// UI is constructed from components. In a JSX file this reports every raw tag,
// every string handed to <Dynamic>, DOM construction and HTML strings, and a JSX
// import source other than the constructed tag list. It takes no options: a gap
// in the design system is filled there, never by a raw element here.
export const CONSTRUCTED_JSX = '@vibespa/eslint-plugin/jsx';

const isRaw = name => name.type === 'JSXNamespacedName' || (name.type === 'JSXIdentifier' && /^[a-z]|-/.test(name.name));
const tagName = name => name.type === 'JSXNamespacedName' ? `${name.namespace.name}:${name.name.name}` : name.name;
const domCalls = new Set(['createElement', 'createElementNS', 'insertAdjacentHTML']);
const htmlProperties = new Set(['innerHTML', 'outerHTML']);
const propertyName = node => node.type === 'MemberExpression'
  ? (node.computed ? node.property.value : node.property.name) : undefined;

function stringValue(value) {
  const expression = value?.type === 'JSXExpressionContainer' ? value.expression : value;
  if (expression?.type === 'Literal' && typeof expression.value === 'string') return expression.value;
  if (expression?.type === 'TemplateLiteral' && expression.expressions.length === 0) return expression.quasis[0].value.cooked;
  return undefined;
}

export default {
  meta: {
    type: 'problem',
    docs: { description: 'UI is built from design-system components only.' },
    schema: [],
    messages: {
      raw: 'Raw <{{name}}>: build UI from design-system components. A missing component is added to the design system, not drawn here.',
      dynamic: '<Dynamic component="{{name}}"> renders a raw element: pass a component.',
      dom: '{{name}} builds DOM outside components.',
      source: `JSX import source {{source}} brings back raw tags. Remove the pragma so the constructed tag list (${CONSTRUCTED_JSX}) applies.`,
    },
  },
  create(context) {
    if (!/\.[cm]?[jt]sx$/.test(context.filename)) return {};
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const source = comment.value.match(/@jsxImportSource\s+(\S+)/)?.[1];
          if (source && source !== CONSTRUCTED_JSX) context.report({ loc: comment.loc, messageId: 'source', data: { source } });
        }
      },
      JSXOpeningElement(node) {
        if (isRaw(node.name)) {
          context.report({ node: node.name, messageId: 'raw', data: { name: tagName(node.name) } });
          return;
        }
        if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'Dynamic') return;
        const component = node.attributes.find(attribute => attribute.type === 'JSXAttribute' && attribute.name.name === 'component');
        const name = stringValue(component?.value);
        if (name !== undefined) context.report({ node: component, messageId: 'dynamic', data: { name } });
      },
      CallExpression(node) {
        const name = propertyName(node.callee);
        if (domCalls.has(name)) context.report({ node, messageId: 'dom', data: { name } });
      },
      AssignmentExpression(node) {
        const name = propertyName(node.left);
        if (htmlProperties.has(name)) context.report({ node, messageId: 'dom', data: { name } });
      },
    };
  },
};

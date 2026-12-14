let parser = require('postcss-selector-parser')

function isPseudoIs(node) {
  return (
    node.type === 'pseudo' &&
    node.value.toLowerCase() === ':is' &&
    node.nodes.some(argument => argument.nodes.length > 0)
  )
}

// Puts an option where its :is() was. When the outer compound has parts
// before :is(), the option's leading combinators and its tag move in front
// of them, so .a:is(b) becomes b.a and .a:is(b c) becomes b c.a.
function insertOption(selector, index, option) {
  let start = index
  while (start > 0 && selector.at(start - 1).type !== 'combinator') start--

  let nodes = option.nodes
  let split = 0
  if (start < index) {
    split = nodes.findLastIndex(node => node.type === 'combinator') + 1
    if (['tag', 'universal'].includes(nodes[split]?.type)) split++
  }
  let outerStart = selector.at(start)

  selector.at(index).replaceWith(...nodes.slice(split))
  for (let node of nodes.slice(0, split))
    selector.insertBefore(outerStart, node)
  return selector
}

function expand(selector) {
  let indexes = []
  selector.each((node, index) => {
    if (isPseudoIs(node)) indexes.push(index)
  })

  let results = [selector]
  for (let index of indexes.reverse()) {
    let options = selector.at(index).nodes.flatMap(expand)
    results = options.flatMap(option =>
      results.map(result => insertOption(result.clone(), index, option.clone()))
    )
  }
  return results
}

let processor = parser(root => {
  root.nodes = root.nodes.flatMap(expand)
})

module.exports = () => {
  return {
    postcssPlugin: 'postcss-pseudo-is',
    Rule(rule) {
      if (!rule.selector.toLowerCase().includes(':is(')) return

      rule.selector = processor.processSync(rule, { lossless: false })
    }
  }
}

module.exports.postcss = true

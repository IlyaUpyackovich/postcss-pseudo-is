let { describe, it } = require('node:test')
let assert = require('node:assert/strict')
let postcss = require('postcss')

let plugin = require('./')

async function run(input, output, opts) {
  let result = await postcss([plugin(opts)]).process(input, { from: undefined })
  assert.equal(result.css, output)
  assert.equal(result.warnings().length, 0)
}

describe('One instance of :is()', () => {
  it('One selector within', async () => {
    await run(':is(h1) {}', 'h1 {}', {})
  })

  it('Two selectors within', async () => {
    await run(':is(h1, h2) {}', 'h1,h2 {}', {})
  })

  it('Two selectors within and any selector before the pseudo-class', async () => {
    await run('body :is(h1, h2) {}', 'body h1,body h2 {}', {})
  })

  it('Two selectors within and any selector after the pseudo-class', async () => {
    await run(':is(h1, h2) p {}', 'h1 p,h2 p {}', {})
  })

  it('Three selectors within and any selector after the pseudo-class', async () => {
    await run(
      ':is(ul, ol, .list) > [hidden] {}',
      'ul>[hidden],ol>[hidden],.list>[hidden] {}',
      {}
    )
  })

  it('Two selectors within and any selectors before and after the pseudo-class', async () => {
    await run('body :is(h1, h2) p {}', 'body h1 p,body h2 p {}', {})
  })

  it('One pseudo-class within attached to any selector before', async () => {
    await run('button:is(:hover) {}', 'button:hover {}', {})
  })

  it('Two pseudo-classes within attached to any selector before', async () => {
    await run(
      'button:is(:hover, :focus) {}',
      'button:hover,button:focus {}',
      {}
    )
  })

  it('Moves a tag within to the front of the compound', async () => {
    await run('.a:is(b, c) {}', 'b.a,c.a {}')
    await run('.x:is(a b) c {}', 'a b.x c {}')
  })

  it('Three pseudo-classes within attached to any selector before and any selector after the pseudo-class', async () => {
    await run(
      'button:is(:hover, :focus, :active) .label {}',
      'button:hover .label,button:focus .label,button:active .label {}',
      {}
    )
  })
})

it('Leaves selectors without :is() untouched', async () => {
  await run('ul  >  li,  a:hover {}', 'ul  >  li,  a:hover {}')
})

it('Leaves :is without arguments untouched', async () => {
  await run('a, :is() {}', 'a,:is() {}')
  await run('a:is, :is(b) {}', 'a:is,b {}')
})

describe('Multiple instances of :is()', () => {
  it('Two instances having one selector within', async () => {
    await run(':is(section) :is(section) h1 {}', 'section section h1 {}')
  })

  it('Two instances having two selectors within', async () => {
    await run(
      ':is(header, main) :is(section, article) h1 {}',
      'header section h1,header article h1,main section h1,main article h1 {}'
    )
  })

  it('Three instances having two selectors within', async () => {
    await run(
      ':is(header, main) :is(section, article) :is(h2, h3) {}',
      'header section h2,header section h3,header article h2,header article h3,main section h2,main section h3,main article h2,main article h3 {}'
    )
  })
})

describe('Nested :is()', () => {
  it('Expands :is() inside :is()', async () => {
    await run(
      'x:is(.a, :is(.b, .c)) y { color: red }',
      'x.a y,x.b y,x.c y { color: red }'
    )
  })

  it('Leaves :is() inside other pseudo-classes', async () => {
    await run(':not(:is(a, b)) {}', ':not(:is(a,b)) {}')
  })
})

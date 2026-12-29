import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as ui from '../index';

describe('server rendering', () => {
  it('renders every component', () => {
    const html = renderToStaticMarkup(
      h(ui.AppShell, null,
        h(ui.PageHeader, { title: 'Title', description: 'Desc' }),
        h(ui.NavBar, {
          items: [{ href: '/', label: 'Home' }],
          pathname: '/',
          renderLink: (item, _active, className) => h('a', { href: item.href, className }, item.label),
        }),
        h(ui.Card, null, h(ui.CardHeader, null, h(ui.CardTitle, null, 'T'), h(ui.CardDescription, null, 'D')),
          h(ui.CardContent, null, h(ui.Label, { htmlFor: 'n' }, 'Name'), h(ui.Input, { id: 'n' }), h(ui.Textarea, {})),
          h(ui.CardFooter, null, h(ui.Button, null, 'Go'), h(ui.Badge, null, 'New'))),
        h(ui.Avatar, null, h(ui.AvatarImage, { src: 'a.png' }), h(ui.AvatarFallback, null, 'K')),
        h(ui.Separator, {}), h(ui.Skeleton, {}),
      ),
    );
    for (const tag of ['<main', '<h1', '<nav', 'for="n"', '<label', '<input', '<textarea', '<button', 'role="separator"']) {
      expect(html).toContain(tag);
    }
  });
});

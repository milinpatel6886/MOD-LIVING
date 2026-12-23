// Describes every editable thing on the website. SchemaForm turns these into forms.
// Each page lists `parts`: a part edits one top-level key of the site content.

const LINKS = ['/', '/#services', '/#about', '/projects', '/contact', 'https://', 'tel:+91', 'mailto:'];
const text = (key, label, extra = {}) => ({ type: 'text', key, label, ...extra });
const area = (key, label, extra = {}) => ({ type: 'textarea', key, label, ...extra });
const link = (key, label = 'Button link', help) => ({ type: 'text', key, label, half: true, suggestions: LINKS, help: help || 'Page like /contact, a section like /#about, or a full link (https://…, tel:…, mailto:…).' });
const media = (key, label, accept = 'any', help, contain = false) => ({ type: 'media', key, label, accept, help, contain });

export const ICON_OPTIONS = ['PencilRuler', 'ShieldCheck', 'Hammer', 'Truck', 'Award', 'BadgeCheck', 'Clock', 'Heart', 'Home', 'Leaf', 'Ruler', 'Sparkles', 'Star', 'ThumbsUp', 'Wrench'];

const heading = [text('heading', 'Heading', { half: true }), text('accent', 'Coloured part of heading', { half: true, help: 'Shown in the brand gradient after the heading.' })];

export const sitePage = {
  title: 'Site Settings',
  description: 'Business details, logo and how the website appears on Google and when shared.',
  parts: [
    {
      key: 'site',
      spec: {
        type: 'group',
        title: 'Business details',
        description: 'Shown in the footer, contact page. The map is set on the Contact & Map page.',
        fields: [
          text('name', 'Business name', { half: true }),
          text('tagline', 'Tagline', { half: true }),
          text('phone', 'Phone number', { half: true }),
          text('email', 'Email', { half: true }),
          area('address', 'Showroom / registered address', { rows: 2 }),
          text('factoryLocation', 'Factory location', { half: true }),
          text('hours', 'Consultation hours', { half: true }),
          {
            type: 'group',
            title: 'Logo & icon',
            fields: [
              media('logo', 'Logo (for light background, header)', 'image', undefined, true),
              media('logoLight', 'Logo (white, for dark footer)', 'image', undefined, true),
              media('favicon', 'Browser tab icon (optional)', 'image', 'Leave empty to use the square MOD LIVING icon. Only upload a square image (at least 512×512) if you want to change it.', true),
            ],
          },
          {
            type: 'group',
            title: 'Google & sharing (SEO)',
            fields: [
              text('metaTitle', 'Page title'),
              area('metaDescription', 'Description', { rows: 3 }),
              media('ogImage', 'Share image (WhatsApp / social previews)', 'image'),
            ],
          },
        ],
      },
    },
  ],
};

const navList = (where) => ({
  key: 'nav',
  spec: {
    type: 'list',
    label: where === 'header' ? 'Header menu links' : 'Footer quick links',
    card: true,
    help: where === 'header'
      ? 'Switch a link on to show it in the top menu of the website. Use the arrows to change the order. (The same link list is used for the footer, so removing a link here removes it from both.)'
      : 'Switch a link on to show it under Quick Links in the footer. Use the arrows to change the order. (The same link list is used for the header, so removing a link here removes it from both.)',
    idKey: 'id',
    addLabel: 'Add link',
    itemTitle: (i) => `${i.label || 'New link'}  →  ${i.to}  ${i[where] ? '' : '(hidden)'}`,
    newItem: () => ({ label: '', to: '/', header: where === 'header', footer: where === 'footer' }),
    fields: [
      text('label', 'Link text', { half: true }),
      link('to', 'Goes to'),
      { type: 'toggle', key: where, label: where === 'header' ? 'Show in header menu' : 'Show in footer' },
    ],
  },
});

const onOff = (key, title) => ({ type: 'section', key, title, toggleKey: 'enabled', toggleLabel: 'Page is live', fields: [], open: false });
const secOff = (key, title) => ({ type: 'section', key, title, toggleKey: 'visible', toggleLabel: 'Show on website', fields: [], open: false });

export const menuPage = {
  title: 'All Pages — On / Off',
  description: 'Every page and section of the website in one list. Switch one off and it disappears from the header, the footer and the page itself. To edit the content of a page, open it from the Pages menu on the left.',
  parts: [
    {
      key: 'pages',
      spec: { type: 'group', title: 'Pages', description: 'The Home page is always on.', fields: [onOff('projects', 'Projects page'), onOff('contact', 'Contact page')] },
    },
    {
      key: 'home',
      spec: {
        type: 'group',
        title: 'Sections of the Home page',
        description: 'Services and About are sections on the Home page, so their menu links (/#services, /#about) go away too when you switch them off.',
        fields: [secOff('hero', 'Top banner (hero)'), secOff('features', 'Feature strip'), secOff('services', 'Services — What we make'), secOff('about', 'About us'), secOff('projects', 'Latest projects'), secOff('cta', 'Bottom call-to-action banner')],
      },
    },
  ],
};

export const headerPage = {
  title: 'Header',
  description: 'The top bar of your website: which links show, in what order, the button and the dark / light switch.',
  parts: [
    navList('header'),
    {
      key: 'headerCta',
      spec: {
        type: 'group',
        title: 'Header button & switch',
        description: 'The coloured button at the right end of the header.',
        fields: [
          { type: 'toggle', key: 'visible', label: 'Show the button in the header' },
          text('label', 'Button text', { half: true }),
          link('to', 'Button goes to'),
          { type: 'toggle', key: 'showThemeToggle', label: 'Show the dark / light mode switch' },
        ],
      },
    },
  ],
};

export const footerPage = {
  title: 'Footer',
  description: 'The bottom of every page. Choose which blocks show, how many items, and what the texts say.',
  parts: [
    {
      key: 'footer',
      spec: {
        type: 'group',
        fields: [
          {
            type: 'group',
            title: 'Which blocks to show',
            description: 'Switch each block on or off.',
            fields: [
              { type: 'toggle', key: 'showAbout', label: 'Logo text (tagline + about)' },
              { type: 'toggle', key: 'buttonVisible', label: 'Footer button' },
              { type: 'toggle', key: 'showQuickLinks', label: 'Quick links column' },
              { type: 'toggle', key: 'showServices', label: 'Services column' },
              { type: 'number', key: 'servicesLimit', label: 'How many services to list', half: true, help: '0 = show all of them.' },
              { type: 'toggle', key: 'showContact', label: 'Contact column' },
              { type: 'toggle', key: 'showPhone', label: '… phone number' },
              { type: 'toggle', key: 'showEmail', label: '… email' },
              { type: 'toggle', key: 'showAddress', label: '… address' },
            ],
          },
          {
            type: 'group',
            title: 'Texts',
            fields: [
              area('about', 'Text under the logo', { rows: 2, help: 'The tagline is shown first, then this text.' }),
              text('buttonLabel', 'Footer button text', { half: true }),
              link('buttonTo', 'Footer button goes to'),
              text('quickLinksTitle', 'Heading: quick links', { half: true }),
              text('servicesTitle', 'Heading: services', { half: true }),
              text('contactTitle', 'Heading: contact', { half: true }),
              text('copyright', 'Copyright text', { half: true, help: '"© year Business name." is added before this.' }),
            ],
          },
        ],
      },
    },
    navList('footer'),
  ],
};

// ───────── SEO & Google ─────────
const meta = (key, title, help) => ({ type: 'section', key, title, description: help, open: false, fields: [text('title', 'Page title (shown on Google)', { help: 'Best 50–65 characters. Put the main words first, e.g. "Modular Kitchen in Ahmedabad | MOD LIVING". Leave empty to use the default.' }), area('description', 'Description (shown under the title)', { rows: 3, help: 'Best 120–160 characters. Say what you do, where, and invite the click.' })] });
const faqFields = [text('q', 'Question', { help: 'Write it the way a customer would ask Google or ChatGPT.' }), area('a', 'Answer', { rows: 4, help: 'A clear, honest answer in 2–4 sentences. AI assistants quote these.' })];

export const seoPage = {
  title: 'SEO & Google',
  description: 'How MOD LIVING appears on Google, Google Maps and in AI answers (ChatGPT, Gemini, Claude, Perplexity). Fill in real details: the more accurate and complete, the better you rank. Keep your name, address and phone EXACTLY the same here, in Site Settings, on your Google Business Profile and on every directory.',
  parts: [
    {
      key: 'seo',
      spec: {
        type: 'group',
        fields: [
          text('city', 'City', { half: true }),
          text('region', 'State', { half: true }),
          text('postalCode', 'Pincode', { half: true }),
          text('priceRange', 'Price range (optional)', { half: true, help: 'Only if you want to show it, e.g. ₹₹ or ₹₹₹.' }),
          text('latitude', 'Map latitude (optional)', { half: true, help: 'Right-click your showroom on Google Maps and copy the first number.' }),
          text('longitude', 'Map longitude (optional)', { half: true }),
          text('googleBusinessUrl', 'Google Business Profile link', { help: 'The link to your Google Maps / Business listing. This is the single biggest factor for "near me" and local searches.' }),
          { type: 'strings', key: 'social', label: 'Your Instagram, Facebook, YouTube, JustDial, IndiaMART… links', addLabel: 'Add link' },
          { type: 'strings', key: 'areasServed', label: 'Areas you serve', addLabel: 'Add area', help: 'Add every locality and city you work in. Each one helps you appear for searches in that area.' },
          { type: 'strings', key: 'keywords', label: 'Search phrases to target', addLabel: 'Add phrase', help: 'What people type in Google, e.g. "modular kitchen in Ahmedabad".' },
          area('aiSummary', 'Short introduction for AI assistants and Google', { rows: 4, help: 'Two or three plain sentences: who you are, what you make, where. ChatGPT, Gemini, Claude and Perplexity read this (also on /llms.txt).' }),
          meta('home', '2 · Home page title & description', 'Leave empty to use Site Settings > "Google title / description".'),
          meta('projects', '3 · Projects page title & description'),
          meta('contact', '4 · Contact page title & description'),
          {
            type: 'list',
            key: 'faqs',
            label: '5 · Questions customers ask (FAQ)',
            card: true,
            help: 'Shown on the Home page text and as rich answers on Google. AI assistants love clear questions and answers: add at least 8.',
            idKey: 'id',
            addLabel: 'Add question',
            itemTitle: (i) => i.q || 'New question',
            newItem: () => ({ q: '', a: '' }),
            fields: faqFields,
          },
          {
            type: 'list',
            key: 'landing',
            label: '6 · Service pages for Google (one page per search)',
            card: true,
            help: 'Each page targets one search, e.g. "modular kitchen in Ahmedabad". It gets its own web address (/the-slug), is added to the sitemap and linked in the footer. Add more pages for other searches such as "L-shaped modular kitchen Ahmedabad".',
            idKey: 'id',
            addLabel: 'Add service page',
            thumbKey: 'image',
            itemTitle: (i) => `${i.h1 || 'New page'}  →  /${i.slug || '…'}  ${i.visible === false ? '(hidden)' : ''}`,
            newItem: () => ({ visible: true, slug: '', title: '', description: '', h1: '', intro: '', image: '', sections: [{ h: '', t: '' }], points: [], faqs: [] }),
            fields: [
              { type: 'toggle', key: 'visible', label: 'Show this page' },
              text('slug', 'Web address (small letters, numbers and dashes)', { help: 'e.g. modular-kitchen-in-ahmedabad becomes yoursite.com/modular-kitchen-in-ahmedabad' }),
              text('h1', 'Main heading (what the page is about)', { help: 'Include the service and the city.' }),
              text('title', 'Google title', { help: 'About 50–65 characters.' }),
              area('description', 'Google description', { rows: 2, help: 'About 120–160 characters.' }),
              area('intro', 'Opening paragraph', { rows: 3 }),
              media('image', 'Photo', 'image'),
              { type: 'list', key: 'sections', label: 'Text sections', addLabel: 'Add section', itemTitle: (s) => s.h || 'New section', newItem: () => ({ h: '', t: '' }), fields: [text('h', 'Heading'), area('t', 'Text', { rows: 5, help: 'Write useful, honest information. Real detail ranks better than keyword stuffing.' })] },
              { type: 'strings', key: 'points', label: 'Key points (tick list)', addLabel: 'Add point' },
              { type: 'list', key: 'faqs', label: 'Questions on this page', addLabel: 'Add question', itemTitle: (f) => f.q || 'New question', newItem: () => ({ q: '', a: '' }), fields: faqFields },
            ],
          },
        ],
      },
    },
  ],
};

const section = (key, title, fields, extra = {}) => ({ type: 'section', key, title, toggleKey: 'visible', toggleLabel: 'Show on website', fields, open: false, ...extra });

export const homePage = {
  title: 'Home Page',
  description: 'Every section of the home page. Open a section to edit it, or switch it off to hide it.',
  parts: [
    {
      key: 'home',
      spec: {
        type: 'group',
        fields: [
          section('hero', 'Top banner (hero)', [
            text('eyebrow', 'Small line above title'),
            text('title', 'Main title'),
            { type: 'number', key: 'gradientFromWord', label: 'Colour the title from word number', half: true, min: 0, help: 'e.g. 5 colours the 5th word to the end. 0 = no colour.' },
            area('subtitle', 'Sub text', { rows: 2 }),
            text('buttonLabel', 'Button text', { half: true }),
            link('buttonLink'),
            {
              type: 'list',
              key: 'slides',
              label: 'Background photos / videos',
              help: 'They change automatically one after another.',
              addLabel: 'Add photo / video',
              thumbKey: 'src',
              itemTitle: (s, i) => `Background ${i + 1}`,
              newItem: () => ({ src: '' }),
              fields: [media('src', 'Photo or video')],
            },
            { type: 'number', key: 'slideSeconds', label: 'Seconds per background', half: true, min: 2, max: 30, step: 0.5 },
          ], { open: true }),
          section('features', 'Feature strip (4 icons below banner)', [
            {
              type: 'list',
              key: 'items',
              label: 'Features',
              addLabel: 'Add feature',
              itemTitle: (i) => i.title,
              newItem: () => ({ icon: 'Star', title: '', text: '' }),
              fields: [{ type: 'select', key: 'icon', label: 'Icon', options: ICON_OPTIONS }, text('title', 'Title'), text('text', 'Text')],
            },
          ]),
          section('services', 'What we make (service cards)', [
            text('eyebrow', 'Small line above heading'),
            ...heading,
            text('cardButton', 'Card button text', { half: true, help: 'Leave empty to hide.' }),
            link('cardLink', 'Cards go to'),
            {
              type: 'list',
              key: 'items',
              label: 'Cards',
              idKey: 'id',
              addLabel: 'Add card',
              thumbKey: 'photo',
              itemTitle: (i) => i.name,
              newItem: () => ({ name: '', text: '', photo: '' }),
              fields: [text('name', 'Title'), text('text', 'Short text'), media('photo', 'Photo or video')],
            },
          ]),
          section('about', 'About us', [
            text('eyebrow', 'Small line above heading'),
            ...heading,
            area('text', 'Paragraph', { rows: 4 }),
            media('image', 'Photo or video'),
            { type: 'strings', key: 'ticks', label: 'Tick points', addLabel: 'Add point' },
            text('buttonLabel', 'Button text', { half: true, help: 'Leave empty to hide the button.' }),
            link('buttonLink'),
          ]),
          section('projects', 'Latest projects', [
            text('eyebrow', 'Small line above heading'),
            ...heading,
            { type: 'number', key: 'count', label: 'How many projects to show', half: true, min: 1, max: 24, help: 'The projects themselves are managed on the Projects page in this panel.' },
            text('buttonLabel', 'Button text', { half: true, help: 'Leave empty to hide the button.' }),
            link('buttonLink'),
          ]),
          section('cta', 'Call to action (bottom banner)', [
            ...heading,
            text('text', 'Sub text'),
            text('buttonLabel', 'Button text', { half: true }),
            link('buttonLink'),
            {
              type: 'list',
              key: 'images',
              label: 'Background photos / videos',
              addLabel: 'Add photo / video',
              thumbKey: 'src',
              itemTitle: (s, i) => `Background ${i + 1}`,
              newItem: () => ({ src: '' }),
              fields: [media('src', 'Photo or video')],
            },
          ]),
        ],
      },
    },
  ],
};

const homeFields = homePage.parts[0].spec.fields;
const homeOnly = (keys, title, description, openAll = false) => ({
  title,
  description,
  parts: [{ key: 'home', spec: { type: 'group', fields: homeFields.filter((f) => keys.includes(f.key)).map((f) => (openAll || f.key === keys[0] ? { ...f, open: true } : f)) } }],
});
export const homeBannerPage = homeOnly(['hero', 'features', 'cta'], 'Home Page', 'The top banner, the feature strip and the bottom banner of the Home page. Services, About and Latest projects have their own pages in the menu.');
export const servicesPage = homeOnly(['services'], 'Services', 'The "What we make" cards on the Home page (also reached by the Services menu link). Use the switch to hide the whole section.');
export const aboutPage = homeOnly(['about'], 'About', 'The About us section of the Home page (also reached by the About menu link). Use the switch to hide the whole section.');

export const projectsPage = (content) => ({
  title: 'Projects',
  description: 'Your project gallery and the Projects page. Add photos or videos, set the category, hide or reorder them.',
  parts: [
    { key: 'pages', spec: { type: 'group', fields: [{ ...onOff('projects', 'Projects page'), open: true }] } },
    {
      key: 'projects',
      spec: {
        type: 'list',
        label: 'Projects',
        card: true,
        help: 'The website builds the category filter buttons from the categories you type here.',
        idKey: 'id',
        hideKey: 'visible',
        thumbKey: 'photo',
        duplicate: true,
        addLabel: 'Add project',
        emptyText: 'No projects yet.',
        itemTitle: (i) => (i.title ? `${i.title}${i.category ? ` — ${i.category}` : ''}` : ''),
        newItem: () => ({ title: '', category: '', photo: '', visible: true }),
        fields: [
          text('title', 'Project name'),
          text('category', 'Category', { suggestions: [...new Set(content.projects.map((p) => p.category).filter(Boolean))], help: 'e.g. Kitchen, Bedroom. Same spelling groups projects together.' }),
          media('photo', 'Photo or video'),
        ],
      },
    },
    {
      key: 'projectsPage',
      spec: {
        type: 'group',
        title: 'Projects page heading',
        open: false,
        fields: [text('eyebrow', 'Small line above title', { half: true }), text('title', 'Page title', { half: true }), text('allLabel', 'Label of the "All" filter', { half: true }), text('emptyText', 'Text when there are no projects', { half: true })],
      },
    },
    { key: 'home', spec: { type: 'group', fields: homeFields.filter((f) => f.key === 'projects').map((f) => ({ ...f, title: 'Latest projects on the Home page' })) } },
  ],
});

export const contactPage = {
  title: 'Contact & Map',
  description: 'Phone, email, address and Google Map shown on the Contact page and footer, plus the page texts and form labels. Form enquiries are saved under Contact Form Entries.',
  parts: [
    { key: 'pages', spec: { type: 'group', fields: [{ ...onOff('contact', 'Contact page'), open: true }] } },
    {
      key: 'site',
      spec: {
        type: 'group',
        title: 'Contact details & map',
        description: 'These are shown on the Contact page and in the website footer.',
        fields: [
          text('phone', 'Phone number', { half: true, help: 'Tapping it on a phone starts a call.' }),
          text('email', 'Email', { half: true, help: 'Tapping it opens the email app.' }),
          area('address', 'Showroom address', { rows: 2 }),
          text('factoryLocation', 'Factory location', { half: true, help: 'Leave empty to hide it.' }),
          text('hours', 'Consultation hours', { half: true, help: 'Leave empty to hide it.' }),
          text('mapUrl', 'Google Maps link of the showroom', {
            placeholder: 'https://maps.app.goo.gl/…',
            help: "Open the showroom on Google Maps → Share → Copy link, and paste it here (the embed code <iframe …> also works). A map then appears on the Contact page; tapping it opens Google Maps and starts the route on the visitor's phone or PC. Leave empty to hide the map.",
          }),
        ],
      },
    },
    {
      key: 'contact',
      spec: {
        type: 'group',
        fields: [
          {
            type: 'group',
            title: 'Heading & info',
            fields: [
              text('eyebrow', 'Small line above title', { half: true }),
              text('title', 'Page title', { half: true }),
              text('infoTitle', 'Info heading', { half: true }),
              area('infoText', 'Info text', { rows: 2 }),
              text('phoneLabel', 'Label: phone', { half: true }),
              text('emailLabel', 'Label: email', { half: true }),
              text('addressLabel', 'Label: address', { half: true }),
              text('factoryLabel', 'Label: factory', { half: true }),
              text('hoursLabel', 'Label: hours', { half: true }),
              text('mapTitle', 'Map heading', { half: true, help: 'Leave empty for no heading.' }),
              text('mapButton', 'Map button text', { half: true }),
            ],
          },
          {
            type: 'group',
            title: 'Form',
            fields: [
              { type: 'section', key: 'fields', title: 'Which boxes the form shows', fields: [
                { type: 'section', key: 'email', title: 'Email box', fields: [{ type: 'toggle', key: 'show', label: 'Show' }, { type: 'toggle', key: 'required', label: 'Visitor must fill it' }] },
                { type: 'section', key: 'city', title: 'City box', fields: [{ type: 'toggle', key: 'show', label: 'Show' }, { type: 'toggle', key: 'required', label: 'Visitor must fill it' }] },
                { type: 'section', key: 'category', title: '“Interested in” dropdown', fields: [{ type: 'toggle', key: 'show', label: 'Show' }, { type: 'toggle', key: 'required', label: 'Visitor must fill it' }] },
                { type: 'section', key: 'message', title: 'Message box', fields: [{ type: 'toggle', key: 'show', label: 'Show' }, { type: 'toggle', key: 'required', label: 'Visitor must fill it' }] },
              ], description: 'Name and phone are always asked. Everything else is up to you.', open: true },
              text('emailFieldLabel', 'Label: email', { half: true }),
              text('nameLabel', 'Label: name', { half: true }),
              text('phoneFieldLabel', 'Label: phone', { half: true }),
              text('cityLabel', 'Label: city', { half: true }),
              text('categoryLabel', 'Label: interested in', { half: true }),
              text('categoryPlaceholder', 'Dropdown placeholder', { half: true }),
              text('messageLabel', 'Label: message', { half: true }),
              text('buttonLabel', 'Submit button text', { half: true }),
              text('successTitle', 'Heading after sending'),
              area('successText', 'Message after sending', { rows: 2 }),
              { type: 'strings', key: 'categories', label: 'Dropdown options (Interested in)', addLabel: 'Add option' },
            ],
          },
        ],
      },
    },
  ],
};

export const offerPage = {
  title: 'Offer Banner',
  description: 'A festival or offer pop-up shown over the website. Visitors see it first every time they open or refresh the site, until they close it with the X.',
  parts: [
    {
      key: 'offer',
      spec: {
        type: 'group',
        title: 'Offer pop-up',
        fields: [
          { type: 'toggle', key: 'enabled', label: 'Show the offer banner on the website' },
          media('image', 'Banner image', 'any', 'Upload your festival / offer poster. Portrait or square posters look best.'),
          text('title', 'Heading (optional)', { half: true }),
          text('buttonLabel', 'Button text (optional)', { half: true, help: 'Leave empty for no button.' }),
          area('text', 'Text (optional)', { rows: 2 }),
          link('buttonLink', 'Button goes to'),
          { type: 'date', key: 'startDate', label: 'Show from (optional)', half: true, help: 'Leave empty to start immediately.' },
          { type: 'date', key: 'endDate', label: 'Show until (optional)', half: true, help: 'Last day it is shown. Leave empty to keep it until you switch it off.' },
          {
            type: 'select',
            key: 'frequency',
            label: 'How often visitors see it',
            options: [
              { value: 'always', label: 'Every time the website opens or is refreshed' },
              { value: 'session', label: 'Once per visit (until the browser tab is closed)' },
            ],
          },
        ],
      },
    },
  ],
};

// Fields the admin can switch off (shown / hidden on the website) — see Hideable in SchemaForm.
// Only fields that the website really checks are listed here, and only at the page level (not inside repeating lists).
const HIDEABLE = {
  site: ['phone', 'email', 'address', 'factoryLocation', 'hours', 'mapUrl'],
  home: ['subtitle', 'buttonLabel', 'cardButton', 'eyebrow', 'text', 'image', 'ticks'],
  contact: ['eyebrow', 'infoText', 'mapTitle'],
};
(function markHideable() {
  let skipEyebrow = false; // the hero has no small line above its title on the website
  const walk = (fields, keys) => (fields || []).forEach((f) => {
    const was = skipEyebrow;
    if (f.key === 'hero') skipEyebrow = true;
    if (f.type === 'list') return;
    if (keys.includes(f.key) && f.type !== 'section' && f.type !== 'group' && !(f.key === 'eyebrow' && skipEyebrow)) f.hideable = true;
    if (f.fields) walk(f.fields, keys);
    skipEyebrow = was;
  });
  const pages = [sitePage, menuPage, homePage, homeBannerPage, servicesPage, aboutPage, contactPage, headerPage, footerPage, offerPage, projectsPage({ projects: [] })];
  pages.forEach((p) => (p.parts || []).forEach((part) => HIDEABLE[part.key] && walk([part.spec], HIDEABLE[part.key])));
})();

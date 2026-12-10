/*
 * Code from Zero - course catalogue.
 *
 * Each course has a `base` path. Lessons live in:
 *   <base>/<level key>/<file>
 *
 * `available: false` entries appear dimmed as planned lessons and are not
 * counted in progress or previous/next navigation.
 */
window.COURSES = [
  {
    id: 'javascript',
    name: 'JavaScript',
    short: 'JS',
    base: 'content',
    tagline: 'Make web pages interactive.',
    test: { title: 'JavaScript test', file: 'test.html' },
    levels: [
      {
        key: 'beginner',
        name: 'Beginner',
        tagline: 'Learn the language from zero',
        lessons: [
          { id: 'beginner-01', title: 'What is JavaScript?', file: '01-what-is-javascript.html', available: true },
          { id: 'beginner-02', title: 'Set up your tools', file: '02-setup.html', available: true },
          { id: 'beginner-03', title: 'Your first program', file: '03-first-program.html', available: true },
          { id: 'beginner-04', title: 'Output and comments', file: '04-output.html', available: true },
          { id: 'beginner-05', title: 'Variables and types', file: '05-variables.html', available: true },
          { id: 'beginner-06', title: 'Operators', file: '06-operators.html', available: true },
          { id: 'beginner-07', title: 'Strings and templates', file: '07-strings.html', available: true },
          { id: 'beginner-08', title: 'Making decisions', file: '08-conditionals.html', available: true },
          { id: 'beginner-09', title: 'Loops', file: '09-loops.html', available: true },
          { id: 'beginner-10', title: 'Arrays', file: '10-arrays.html', available: true },
          { id: 'beginner-11', title: 'Functions', file: '11-functions.html', available: true },
          { id: 'beginner-12', title: 'Objects', file: '12-objects.html', available: true },
          { id: 'beginner-13', title: 'Reading errors', file: '13-errors.html', available: true },
          { id: 'beginner-14', title: 'Beginner project', file: '14-project.html', available: true }
        ]
      },
      {
        key: 'medium',
        name: 'Medium',
        tagline: 'Bring pages to life',
        lessons: [
          { id: 'medium-01', title: 'The DOM', file: '01-dom.html', available: true },
          { id: 'medium-02', title: 'Changing the page', file: '02-changing.html', available: true },
          { id: 'medium-03', title: 'Events', file: '03-events.html', available: true },
          { id: 'medium-04', title: 'Forms and validation', file: '04-forms.html', available: true },
          { id: 'medium-05', title: 'Classes', file: '05-classes.html', available: true },
          { id: 'medium-06', title: 'Inheritance', file: '06-inheritance.html', available: true },
          { id: 'medium-07', title: 'JSON and data', file: '07-json.html', available: true },
          { id: 'medium-08', title: 'localStorage', file: '08-storage.html', available: true },
          { id: 'medium-09', title: 'Array methods', file: '09-array-methods.html', available: true },
          { id: 'medium-10', title: 'Destructuring and spread', file: '10-destructuring.html', available: true },
          { id: 'medium-11', title: 'Error handling', file: '11-errors.html', available: true },
          { id: 'medium-12', title: 'Date and Math', file: '12-date-math.html', available: true },
          { id: 'medium-13', title: 'Async basics', file: '13-async.html', available: true },
          { id: 'medium-14', title: 'To-do list project', file: '14-project.html', available: true }
        ]
      },
      {
        key: 'complex',
        name: 'Complex',
        tagline: 'Think like a developer',
        lessons: [
          { id: 'complex-01', title: 'Closures and scope', file: '01-closures.html', available: true },
          { id: 'complex-02', title: 'this and prototypes', file: '02-prototypes.html', available: true },
          { id: 'complex-03', title: 'Promises in depth', file: '03-promises.html', available: true },
          { id: 'complex-04', title: 'async / await', file: '04-async-await.html', available: true },
          { id: 'complex-05', title: 'Working with APIs', file: '05-apis.html', available: true },
          { id: 'complex-06', title: 'Regular expressions', file: '06-regex.html', available: true },
          { id: 'complex-07', title: 'Modules', file: '07-modules.html', available: true },
          { id: 'complex-08', title: 'Canvas and graphics', file: '08-canvas.html', available: true },
          { id: 'complex-09', title: 'Debugging and DevTools', file: '09-debugging.html', available: true },
          { id: 'complex-10', title: 'Testing basics', file: '10-testing.html', available: true },
          { id: 'complex-11', title: 'Capstone project', file: '11-project.html', available: true }
        ]
      }
    ]
  },
  {
    id: 'python',
    name: 'Python',
    short: 'PY',
    base: 'content/python',
    tagline: 'Readable code for data, tools, and automation.',
    test: { title: 'Python test', file: 'test.html' },
    levels: [
      {
        key: 'beginner',
        name: 'Beginner',
        tagline: 'Learn the language from zero',
        lessons: [
          { id: 'python-01', title: 'What is Python?', file: '01-what-is-python.html', available: true },
          { id: 'python-02', title: 'Set up your tools', file: '02-setup.html', available: true },
          { id: 'python-03', title: 'Your first program', file: '03-first-program.html', available: true },
          { id: 'python-04', title: 'Output and comments', file: '04-output.html', available: true },
          { id: 'python-05', title: 'Variables and types', file: '05-variables.html', available: true },
          { id: 'python-06', title: 'Numbers and operators', file: '06-numbers.html', available: true },
          { id: 'python-07', title: 'Strings', file: '07-strings.html', available: true },
          { id: 'python-08', title: 'Making decisions', file: '08-conditionals.html', available: true },
          { id: 'python-09', title: 'Loops', file: '09-loops.html', available: true },
          { id: 'python-10', title: 'Lists', file: '10-lists.html', available: true },
          { id: 'python-11', title: 'Functions', file: '11-functions.html', available: true },
          { id: 'python-12', title: 'Dictionaries', file: '12-dictionaries.html', available: true },
          { id: 'python-13', title: 'Reading errors', file: '13-errors.html', available: true },
          { id: 'python-14', title: 'Beginner project', file: '14-project.html', available: true }
        ]
      },
      {
        key: 'medium',
        name: 'Medium',
        tagline: 'Modules, classes, and real files',
        lessons: [
          { id: 'python-m01', title: 'Modules and files', file: '01-modules.html', available: false },
          { id: 'python-m02', title: 'Classes', file: '02-classes.html', available: false },
          { id: 'python-m03', title: 'Inheritance', file: '03-inheritance.html', available: false },
          { id: 'python-m04', title: 'Handling exceptions', file: '04-exceptions.html', available: false },
          { id: 'python-m05', title: 'Tuples and sets', file: '05-tuples-sets.html', available: false },
          { id: 'python-m06', title: 'Comprehensions', file: '06-comprehensions.html', available: false },
          { id: 'python-m07', title: 'Iterators and generators', file: '07-iterators.html', available: false },
          { id: 'python-m08', title: 'Decorators', file: '08-decorators.html', available: false },
          { id: 'python-m09', title: 'JSON and files', file: '09-json.html', available: false },
          { id: 'python-m10', title: 'Testing', file: '10-testing.html', available: false },
          { id: 'python-m11', title: 'Virtual environments', file: '11-venv.html', available: false },
          { id: 'python-m12', title: 'Packages and pip', file: '12-pip.html', available: false },
          { id: 'python-m13', title: 'CSV and data', file: '13-csv.html', available: false },
          { id: 'python-m14', title: 'Data project', file: '14-project.html', available: false }
        ]
      },
      {
        key: 'complex',
        name: 'Complex',
        tagline: 'Write professional Python',
        lessons: [
          { id: 'python-c01', title: 'Generators in depth', file: '01-generators.html', available: false },
          { id: 'python-c02', title: 'Context managers', file: '02-context.html', available: false },
          { id: 'python-c03', title: 'Type hints', file: '03-typing.html', available: false },
          { id: 'python-c04', title: 'Dataclasses', file: '04-dataclasses.html', available: false },
          { id: 'python-c05', title: 'Concurrency', file: '05-concurrency.html', available: false },
          { id: 'python-c06', title: 'Async Python', file: '06-async.html', available: false },
          { id: 'python-c07', title: 'Performance', file: '07-performance.html', available: false },
          { id: 'python-c08', title: 'Packaging', file: '08-packaging.html', available: false },
          { id: 'python-c09', title: 'Command-line tools', file: '09-cli.html', available: false },
          { id: 'python-c10', title: 'Web APIs', file: '10-apis.html', available: false },
          { id: 'python-c11', title: 'Capstone project', file: '11-project.html', available: false }
        ]
      }
    ]
  },
  {
    id: 'html',
    name: 'HTML',
    short: 'HTML',
    base: 'content/html',
    tagline: 'Structure and content for web pages.',
    levels: [
      {
        key: 'beginner',
        name: 'Beginner',
        tagline: 'Build pages from tags',
        lessons: [
          { id: 'html-01', title: 'What is HTML?', file: '01-what-is-html.html', available: true },
          { id: 'html-02', title: 'Your first page', file: '02-first-page.html', available: true },
          { id: 'html-03', title: 'Text and headings', file: '03-text.html', available: true },
          { id: 'html-04', title: 'Links and images', file: '04-links-images.html', available: true },
          { id: 'html-05', title: 'Lists and tables', file: '05-lists-tables.html', available: true },
          { id: 'html-06', title: 'Page structure', file: '06-structure.html', available: true },
          { id: 'html-07', title: 'Forms and labels', file: '07-forms.html', available: true },
          { id: 'html-08', title: 'Beginner project', file: '08-project.html', available: true }
        ]
      },
      {
        key: 'medium',
        name: 'Medium',
        tagline: 'Media, accessibility, and real pages',
        lessons: [
          { id: 'html-m01', title: 'Block, inline, and flow', file: '01-flow.html', available: true },
          { id: 'html-m02', title: 'Audio, video, and images', file: '02-media.html', available: true },
          { id: 'html-m03', title: 'Forms in depth', file: '03-forms-advanced.html', available: true },
          { id: 'html-m04', title: 'Accessibility and keyboard', file: '04-accessibility.html', available: true },
          { id: 'html-m05', title: 'Head, metadata, and sharing', file: '05-head-meta.html', available: true },
          { id: 'html-m06', title: 'Inline SVG and icons', file: '06-svg-icons.html', available: true },
          { id: 'html-m07', title: 'Native interactive elements', file: '07-native-widgets.html', available: true },
          { id: 'html-m08', title: 'Medium project', file: '08-project.html', available: true }
        ]
      }
    ]
  },
  {
    id: 'css',
    name: 'CSS',
    short: 'CSS',
    base: 'content/css',
    tagline: 'Colour, spacing, and layout.',
    levels: [
      {
        key: 'beginner',
        name: 'Beginner',
        tagline: 'Style pages step by step',
        lessons: [
          { id: 'css-01', title: 'What is CSS?', file: '01-what-is-css.html', available: true },
          { id: 'css-02', title: 'Your first styles', file: '02-first-styles.html', available: true },
          { id: 'css-03', title: 'Selectors', file: '03-selectors.html', available: true },
          { id: 'css-04', title: 'Colour and text', file: '04-colors-text.html', available: true },
          { id: 'css-05', title: 'The box model', file: '05-box-model.html', available: true },
          { id: 'css-06', title: 'Borders and backgrounds', file: '06-borders-backgrounds.html', available: true },
          { id: 'css-07', title: 'Flexbox', file: '07-flexbox.html', available: true },
          { id: 'css-08', title: 'Beginner project', file: '08-project.html', available: true }
        ]
      },
      {
        key: 'medium',
        name: 'Medium',
        tagline: 'Layout, motion, and design systems',
        lessons: [
          { id: 'css-m01', title: 'Cascade and specificity', file: '01-cascade.html', available: true },
          { id: 'css-m02', title: 'Units and fluid sizing', file: '02-units.html', available: true },
          { id: 'css-m03', title: 'Display and positioning', file: '03-positioning.html', available: true },
          { id: 'css-m04', title: 'CSS Grid', file: '04-grid.html', available: true },
          { id: 'css-m05', title: 'Responsive design', file: '05-responsive.html', available: true },
          { id: 'css-m06', title: 'Transitions and animations', file: '06-motion.html', available: true },
          { id: 'css-m07', title: 'Custom properties', file: '07-variables.html', available: true },
          { id: 'css-m08', title: 'Pseudo-elements and states', file: '08-pseudo-elements.html', available: true },
          { id: 'css-m09', title: 'Medium project', file: '09-project.html', available: true }
        ]
      }
    ]
  }
];

window.GUIDES = [
  { id: 'guide-vscode', title: 'Using VS Code', href: 'content/guides/vscode.html' }
];

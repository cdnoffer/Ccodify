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
          { id: 'python-m01', title: 'Modules and files', file: '01-modules.html', available: true },
          { id: 'python-m02', title: 'Classes', file: '02-classes.html', available: true },
          { id: 'python-m03', title: 'Inheritance', file: '03-inheritance.html', available: true },
          { id: 'python-m04', title: 'Handling exceptions', file: '04-exceptions.html', available: true },
          { id: 'python-m05', title: 'Tuples and sets', file: '05-tuples-sets.html', available: true },
          { id: 'python-m06', title: 'Comprehensions', file: '06-comprehensions.html', available: true },
          { id: 'python-m07', title: 'Iterators and generators', file: '07-iterators.html', available: true },
          { id: 'python-m08', title: 'Decorators', file: '08-decorators.html', available: true },
          { id: 'python-m09', title: 'JSON and files', file: '09-json.html', available: true },
          { id: 'python-m10', title: 'Testing', file: '10-testing.html', available: true },
          { id: 'python-m11', title: 'Virtual environments', file: '11-venv.html', available: true },
          { id: 'python-m12', title: 'Packages and pip', file: '12-pip.html', available: true },
          { id: 'python-m13', title: 'CSV and data', file: '13-csv.html', available: true },
          { id: 'python-m14', title: 'Data project', file: '14-project.html', available: true }
        ]
      },
      {
        key: 'complex',
        name: 'Complex',
        tagline: 'Write professional Python',
        lessons: [
          { id: 'python-c01', title: 'Generators in depth', file: '01-generators.html', available: true },
          { id: 'python-c02', title: 'Context managers', file: '02-context.html', available: true },
          { id: 'python-c03', title: 'Type hints', file: '03-typing.html', available: true },
          { id: 'python-c04', title: 'Dataclasses', file: '04-dataclasses.html', available: true },
          { id: 'python-c05', title: 'Concurrency', file: '05-concurrency.html', available: true },
          { id: 'python-c06', title: 'Async Python', file: '06-async.html', available: true },
          { id: 'python-c07', title: 'Performance', file: '07-performance.html', available: true },
          { id: 'python-c08', title: 'Packaging', file: '08-packaging.html', available: true },
          { id: 'python-c09', title: 'Command-line tools', file: '09-cli.html', available: true },
          { id: 'python-c10', title: 'Web APIs', file: '10-apis.html', available: true },
          { id: 'python-c11', title: 'Capstone project', file: '11-project.html', available: true }
        ]
      }
    ]
  },
  {
    id: 'cpp',
    name: 'C++',
    short: 'C++',
    base: 'content/cpp',
    tagline: 'Fast, compiled code with control over memory.',
    levels: [
      {
        key: 'beginner',
        name: 'Beginner',
        tagline: 'Compile your first programs',
        lessons: [
          { id: 'cpp-b01', title: 'What is C++?', file: '01-what-is-cpp.html', available: true },
          { id: 'cpp-b02', title: 'Install a compiler', file: '02-install.html', available: true },
          { id: 'cpp-b03', title: 'Your first program', file: '03-first-program.html', available: true },
          { id: 'cpp-b04', title: 'Variables and types', file: '04-variables.html', available: true },
          { id: 'cpp-b05', title: 'Input and output', file: '05-input-output.html', available: true },
          { id: 'cpp-b06', title: 'Operators and maths', file: '06-operators.html', available: true },
          { id: 'cpp-b07', title: 'Decisions', file: '07-decisions.html', available: true },
          { id: 'cpp-b08', title: 'Loops', file: '08-loops.html', available: true },
          { id: 'cpp-b09', title: 'Functions', file: '09-functions.html', available: true },
          { id: 'cpp-b10', title: 'Project: number guessing', file: '10-project.html', available: true }
        ]
      },
      {
        key: 'medium',
        name: 'Medium',
        tagline: 'STL, classes, and files',
        lessons: [
          { id: 'cpp-m01', title: 'Arrays and vectors', file: '01-arrays-vectors.html', available: true },
          { id: 'cpp-m02', title: 'Strings in depth', file: '02-strings.html', available: true },
          { id: 'cpp-m03', title: 'References and pointers', file: '03-references-pointers.html', available: true },
          { id: 'cpp-m04', title: 'Structs and classes', file: '04-structs-classes.html', available: true },
          { id: 'cpp-m05', title: 'Headers and multiple files', file: '05-headers.html', available: true },
          { id: 'cpp-m06', title: 'Exceptions', file: '06-exceptions.html', available: true },
          { id: 'cpp-m07', title: 'File input and output', file: '07-files.html', available: true },
          { id: 'cpp-m08', title: 'STL algorithms', file: '08-algorithms.html', available: true },
          { id: 'cpp-m09', title: 'Maps and sets', file: '09-maps-sets.html', available: true },
          { id: 'cpp-m10', title: 'Project: contact book', file: '10-project.html', available: true }
        ]
      },
      {
        key: 'complex',
        name: 'Complex',
        tagline: 'Memory, templates, and real projects',
        lessons: [
          { id: 'cpp-c01', title: 'Memory and RAII', file: '01-memory-raii.html', available: true },
          { id: 'cpp-c02', title: 'Class design', file: '02-class-design.html', available: true },
          { id: 'cpp-c03', title: 'Inheritance and polymorphism', file: '03-inheritance.html', available: true },
          { id: 'cpp-c04', title: 'Templates', file: '04-templates.html', available: true },
          { id: 'cpp-c05', title: 'Move semantics', file: '05-move-semantics.html', available: true },
          { id: 'cpp-c06', title: 'Concurrency', file: '06-concurrency.html', available: true },
          { id: 'cpp-c07', title: 'Performance', file: '07-performance.html', available: true },
          { id: 'cpp-c08', title: 'CMake and build systems', file: '08-cmake.html', available: true },
          { id: 'cpp-c09', title: 'Testing and debugging', file: '09-testing-debugging.html', available: true },
          { id: 'cpp-c10', title: 'Capstone: inventory manager', file: '10-project.html', available: true }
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
      },
      {
        key: 'complex',
        name: 'Complex',
        tagline: 'Components, media, and the modern web',
        lessons: [
          { id: 'html-c01', title: 'Web Components', file: '01-web-components.html', available: true },
          { id: 'html-c02', title: 'Templates and slots', file: '02-templates-slots.html', available: true },
          { id: 'html-c03', title: 'Iframes and embedding', file: '03-iframes.html', available: true },
          { id: 'html-c04', title: 'SVG paths in depth', file: '04-svg-paths.html', available: true },
          { id: 'html-c05', title: 'Advanced media', file: '05-media-advanced.html', available: true },
          { id: 'html-c06', title: 'Drag and drop', file: '06-drag-drop.html', available: true },
          { id: 'html-c07', title: 'The validation API', file: '07-validation-api.html', available: true },
          { id: 'html-c08', title: 'International text', file: '08-internationalization.html', available: true },
          { id: 'html-c09', title: 'Structured data', file: '09-structured-data.html', available: true },
          { id: 'html-c10', title: 'Resource hints and loading', file: '10-resource-hints.html', available: true },
          { id: 'html-c11', title: 'Capstone project', file: '11-project.html', available: true }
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
      },
      {
        key: 'complex',
        name: 'Complex',
        tagline: 'Modern CSS and design systems',
        lessons: [
          { id: 'css-c01', title: 'Container queries', file: '01-container-queries.html', available: true },
          { id: 'css-c02', title: 'Cascade layers', file: '02-cascade-layers.html', available: true },
          { id: 'css-c03', title: 'Modern colour', file: '03-modern-color.html', available: true },
          { id: 'css-c04', title: 'Logical properties', file: '04-logical-properties.html', available: true },
          { id: 'css-c05', title: 'Subgrid', file: '05-subgrid.html', available: true },
          { id: 'css-c06', title: 'View and scroll animations', file: '06-view-transitions.html', available: true },
          { id: 'css-c07', title: 'Object fit and ratios', file: '07-object-fit.html', available: true },
          { id: 'css-c08', title: 'CSS architecture', file: '08-architecture.html', available: true },
          { id: 'css-c09', title: 'CSS performance', file: '09-performance.html', available: true },
          { id: 'css-c10', title: 'Accessibility audit', file: '10-accessibility-audit.html', available: true },
          { id: 'css-c11', title: 'Capstone project', file: '11-project.html', available: true }
        ]
      }
    ]
  },
  {
    id: 'projects',
    name: 'Projects',
    short: 'PRJ',
    base: 'content',
    tagline: 'Build complete apps with all four languages.',
    levels: [
      {
        key: 'projects',
        name: 'Projects',
        tagline: 'Put it all together',
        lessons: [
          { id: 'projects-01', title: 'What is a full project?', file: '01-what-is-a-full-project.html', available: true },
          { id: 'projects-02', title: 'Setup and structure', file: '02-setup.html', available: true },
          { id: 'projects-03', title: 'Build the HTML shell', file: '03-html.html', available: true },
          { id: 'projects-04', title: 'Style the app with CSS', file: '04-css.html', available: true },
          { id: 'projects-05', title: 'Front-end state with JS', file: '05-javascript.html', available: true },
          { id: 'projects-06', title: 'The Python API with Flask', file: '06-flask.html', available: true },
          { id: 'projects-07', title: 'Connect the front end', file: '07-connect.html', available: true },
          { id: 'projects-08', title: 'Store data safely', file: '08-data.html', available: true },
          { id: 'projects-09', title: 'Test and debug the stack', file: '09-testing.html', available: true },
          { id: 'projects-10', title: 'Deploy and extend', file: '10-deploy.html', available: true }
        ]
      }
    ]
  }
];

window.GUIDES = [
  { id: 'guide-vscode', title: 'Using VS Code', href: 'content/guides/vscode.html' }
];

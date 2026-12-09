/*
 * Code from Zero - course tests.
 *
 * Each course has a "test" entry in lessons.js pointing at a page that loads
 * this file. Add or edit questions here; the page renders them automatically.
 *
 * Shape: { q: question, options: [...], answer: index of correct option, why: explanation }
 */
window.QUIZZES = {
  javascript: [
    {
      q: 'Which keyword declares a value that cannot be reassigned?',
      options: ['let', 'const', 'var', 'fixed'],
      answer: 1,
      why: 'const creates a binding you cannot point at another value. let allows reassignment.'
    },
    {
      q: 'What does console.log(typeof "42") print?',
      options: ['"number"', '"string"', '"text"', '42'],
      answer: 1,
      why: 'Quotes make it a string, so typeof reports "string" even though it looks numeric.'
    },
    {
      q: 'What is the value of 10 % 3?',
      options: ['3', '1', '0', '3.33'],
      answer: 1,
      why: '% is the remainder. 10 divided by 3 is 3 with 1 left over.'
    },
    {
      q: 'Which loop gives you each array value directly?',
      options: ['for...in', 'for...of', 'while', 'do...while'],
      answer: 1,
      why: 'for...of walks the values. for...in walks the keys (indexes for arrays).'
    },
    {
      q: 'What does document.querySelector("h1") return when no h1 exists?',
      options: ['undefined', 'an empty array', 'null', 'an error is thrown'],
      answer: 2,
      why: 'querySelector returns the first match or null. Reading a property of null then throws.'
    },
    {
      q: 'Which comparison checks value AND type?',
      options: ['==', '=', '===', '!='],
      answer: 2,
      why: '=== is strict equality: "5" === 5 is false. == converts types before comparing.'
    },
    {
      q: 'What does ["a", "b"].join("-") produce?',
      options: ['["a-b"]', '"a-b"', '"ab"', '["a", "b"]'],
      answer: 1,
      why: 'join glues the values into a string using the separator you pass.'
    },
    {
      q: 'What does a function return if it has no return statement?',
      options: ['null', '0', 'undefined', 'an empty string'],
      answer: 2,
      why: 'A function without return produces undefined. That is why returning values matters.'
    }
  ],

  python: [
    {
      q: 'Which keyword defines a function?',
      options: ['function', 'def', 'fun', 'lambda'],
      answer: 1,
      why: 'Python uses def name(parameters): and an indented body.'
    },
    {
      q: 'How does Python mark the body of an if block?',
      options: ['Curly braces', 'The end keyword', 'Indentation', 'Parentheses'],
      answer: 2,
      why: 'Python uses indentation (normally four spaces) instead of braces.'
    },
    {
      q: 'What does 10 // 3 evaluate to?',
      options: ['3.33', '3', '4', '1'],
      answer: 1,
      why: '// is floor division: it divides and rounds down to a whole number.'
    },
    {
      q: 'What type is the value 3.0?',
      options: ['int', 'float', 'str', 'bool'],
      answer: 1,
      why: 'A number with a decimal point is a float, even when the part after it is zero.'
    },
    {
      q: 'What does len("hello") return?',
      options: ['4', '5', '6', '"hello"'],
      answer: 1,
      why: 'len counts characters; "hello" has five.'
    },
    {
      q: 'Which of these values is truthy in an if condition?',
      options: ['0', '""', '[]', '"0"'],
      answer: 3,
      why: 'A non-empty string is truthy, even "0". 0, "" and [] are falsy.'
    },
    {
      q: 'How do you start a single-line comment?',
      options: ['//', '#', '--', '/*'],
      answer: 1,
      why: 'Python uses # for comments. // and /* */ belong to JavaScript.'
    },
    {
      q: 'What does {"a": 1}.get("b", 0) return?',
      options: ['KeyError', 'None', '0', '1'],
      answer: 2,
      why: 'get returns the fallback (0) when the key is missing, instead of raising KeyError.'
    }
  ]
};

// Minimal Tree-sitter grammar for Ato (Atopile)
// Adjust freely as the language spec evolves.

function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}
function commaSep(rule) {
  return optional(seq(rule, repeat(seq(",", rule))));
}

module.exports = grammar({
  name: "ato",

  extras: ($) => [$.comment, /\s/],

  word: ($) => $.identifier,

  rules: {
    source_file: ($) => repeat($._statement),

    _statement: ($) =>
      choice(
        $.import_stmt,
        $.module_decl,
        $.interface_decl,
        $.let_stmt,
        $.assignment,
        $.assert_stmt,
        $.expression_stmt,
        $.empty_stmt,
      ),

    empty_stmt: ($) => ";",

    import_stmt: ($) =>
      seq(
        "import",
        commaSep1($.identifier),
        optional(seq("from", field("from", choice($.string, $.identifier)))),
        optional(seq("as", field("alias", $.identifier))),
        optional(";"),
      ),

    module_decl: ($) => seq("module", field("name", $.identifier), $.block),
    interface_decl: ($) => seq("interface", field("name", $.identifier), $.block),

    block: ($) => seq("{", repeat($._statement), "}"),

    let_stmt: ($) =>
      seq(
        choice("let", "const"),
        field("name", $.identifier),
        optional(seq(":", field("type", $.type))),
        "=",
        field("value", $._expr),
        optional(";"),
      ),

    assignment: ($) => seq(field("left", $.lvalue), "=", field("right", $._expr), optional(";")),

    lvalue: ($) => choice($.identifier, $.member_expression, $.subscript_expression),

    assert_stmt: ($) => seq("assert", $._expr, optional(";")),

    expression_stmt: ($) => seq($._expr, optional(";")),

    _expr: ($) =>
      choice(
        $.binary_expression,
        $.unary_expression,
        $.call_expression,
        $.member_expression,
        $.subscript_expression,
        $.parenthesized_expression,
        $.identifier,
        $.number,
        $.string,
        $.boolean,
      ),

    parenthesized_expression: ($) => seq("(", $._expr, ")"),

    boolean: ($) => choice("true", "false"),

    number: ($) => token(seq(optional(choice("+", "-")), /\d+/, optional(seq(".", /\d+/)))),

    string: ($) =>
      choice(
        seq('"', repeat(choice(/[^"\\]/, /\\./)), '"'),
        seq("'", repeat(choice(/[^'\\]/, /\\./)), "'"),
      ),

    identifier: ($) => /[A-Za-z_][A-Za-z0-9_]*/,

    unary_expression: ($) =>
      prec(7, seq(field("operator", choice("!", "-", "+", "not")), field("argument", $._expr))),

    binary_expression: ($) => {
      const table = [
        [1, choice("or")],
        [2, choice("and")],
        [3, choice("==", "!=", "<", "<=", ">", ">=")],
        [4, choice("+", "-")],
        [5, choice("*", "/", "%")],
      ];
      return choice(
        ...table.map(([precVal, ops]) =>
          prec.left(
            precVal,
            seq(field("left", $._expr), field("operator", ops), field("right", $._expr)),
          ),
        ),
      );
    },

    call_expression: ($) => prec(8, seq(field("function", $._expr), "(", commaSep($._expr), ")")),

    member_expression: ($) =>
      prec(9, seq(field("object", $._expr), ".", field("property", $.identifier))),

    subscript_expression: ($) =>
      prec(9, seq(field("object", $._expr), "[", field("index", $._expr), "]")),

    comment: ($) => token(seq("#", /.*/)),

    type: ($) => $.identifier,
  },
});

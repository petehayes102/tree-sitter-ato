package tree_sitter_ato_test

import (
	"testing"

	tree_sitter "github.com/smacker/go-tree-sitter"
	"github.com/tree-sitter/tree-sitter-ato"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_ato.Language())
	if language == nil {
		t.Errorf("Error loading Ato grammar")
	}
}

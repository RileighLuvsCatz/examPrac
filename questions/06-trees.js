/*
 * Shared setup for most questions in this file:
 *   datatype 'a tree = Leaf | Node of 'a tree * 'a * 'a tree;
 *   fun treeFold f base Leaf = base
 *     | treeFold f base (Node (l, x, r)) = f (treeFold f base l, x, treeFold f base r);
 *   val t = Node (Node (Node (Leaf, 1, Leaf), 3, Node (Leaf, 4, Leaf)), 5, Node (Leaf, 8, Leaf));
 *
 *         5
 *        / \
 *       3   8
 *      / \
 *     1   4
 */
(function () {
  const T = "      5\n     / \\\n    3   8\n   / \\\n  1   4\n\nval t = Node (Node (Node (Leaf, 1, Leaf), 3, Node (Leaf, 4, Leaf)),\n              5,\n              Node (Leaf, 8, Leaf));";
  const FOLD = "fun treeFold f base Leaf = base\n  | treeFold f base (Node (l, x, r)) =\n      f (treeFold f base l, x, treeFold f base r);";

  Bank.add({
    topic: "Trees",
    blurb: "'a tree, BSTs, traversals, and treeFold. Practice exam P6, HW 5 B4, Lecture 8.",
    questions: [
      {
        id: "tree-doubleTree",
        source: "Practice exam P6a",
        prompt: "Which recursive definition of `doubleTree : int tree -> int tree` doubles every value and keeps the shape?",
        mono: true,
        options: [
          { text: "fun doubleTree Leaf = Leaf | doubleTree (Node (l, x, r)) = Node (doubleTree l, 2 * x, doubleTree r)", correct: true, why: "A Leaf stays a Leaf. For a Node, rebuild a Node in the same position with the value doubled and both subtrees processed recursively." },
          { text: "fun doubleTree Leaf = Leaf | doubleTree (Node (l, x, r)) = Node (l, 2 * x, r)", why: "This only doubles the root; the subtrees are copied unchanged because there's no recursive call on `l` and `r`." },
          { text: "fun doubleTree Leaf = 0 | doubleTree (Node (l, x, r)) = doubleTree l + 2 * x + doubleTree r", why: "This returns an int (twice the sum of the tree), not a tree. Rebuild with `Node` to keep the shape." },
          { text: "fun doubleTree (Node (l, x, r)) = Node (doubleTree l, 2 * x, doubleTree r)", why: "There's no Leaf case. Every path ends at a Leaf, so this would raise `Match` on any tree." },
        ],
      },
      {
        id: "tree-maxBST",
        source: "Practice exam P6b",
        prompt: "Which implements `maxBST : 'a tree -> 'a option` using the BST property (largest value is reached by always going right)?",
        mono: true,
        options: [
          { text: "fun maxBST Leaf = NONE | maxBST (Node (_, x, Leaf)) = SOME x | maxBST (Node (_, _, r)) = maxBST r", correct: true, why: "If a node has no right child, nothing bigger exists: return its value. Otherwise keep going right. The Leaf clause only applies to an empty tree." },
          { text: "fun maxBST Leaf = NONE | maxBST (Node (_, _, r)) = maxBST r", why: "This always walks right until it hits a Leaf, then returns NONE, even for non-empty trees. You need to stop at the node whose right child is Leaf." },
          { text: "fun maxBST Leaf = NONE | maxBST (Node (_, x, _)) = SOME x", why: "This returns the root's value. In a BST the root is not necessarily the max (in `t` it's 5, but the max is 8)." },
          { text: "fun maxBST Leaf = NONE | maxBST (Node (Leaf, x, _)) = SOME x | maxBST (Node (l, _, _)) = maxBST l", why: "This goes left, which finds the MINIMUM of a BST." },
        ],
        explain: "No comparisons needed: the BST property tells you where the largest value is. Type is `'a tree -> 'a option` because nothing is compared.",
      },
      {
        id: "tree-preorder-callback",
        source: "Practice exam P6c",
        prompt: "Which callback makes `treeFold ____ [] t` produce the pre-order list (node, then left, then right)?",
        code: FOLD,
        mono: true,
        options: [
          { text: "fn (l, x, r) => x :: l @ r", correct: true, why: "`l` and `r` are already the pre-order lists of the subtrees. Put the node's value first, then the left list, then the right. (`::` and `@` are both right-associative at the same precedence, so this is `x :: (l @ r)`.)" },
          { text: "fn (l, x, r) => l @ [x] @ r", why: "Value in the middle is in-order: `[1, 3, 4, 5, 8]` for `t`." },
          { text: "fn (l, x, r) => l @ r @ [x]", why: "Value last is post-order: `[1, 4, 3, 8, 5]` for `t`." },
          { text: "fn (l, x, r) => x :: l :: r", why: "`l` is a list, so `l :: r` would put a whole list as an element of `r`. It's a type error; use `@` to join lists." },
        ],
      },
      {
        id: "tree-traversals-t",
        source: "HW 5 B4.2 · Practice exam P6c",
        prompt: "For the tree `t` below, what are the pre-order and in-order lists?",
        code: T,
        options: [
          { text: "pre-order `[5, 3, 1, 4, 8]`, in-order `[1, 3, 4, 5, 8]`", correct: true, why: "Pre-order visits the node before its subtrees: 5, then the left subtree (3, 1, 4), then 8. In-order visits left, node, right, which gives sorted order for a BST." },
          { text: "pre-order `[1, 3, 4, 5, 8]`, in-order `[5, 3, 1, 4, 8]`", why: "These are swapped. In-order of a BST is sorted; pre-order starts with the root." },
          { text: "pre-order `[5, 3, 8, 1, 4]`, in-order `[1, 3, 4, 5, 8]`", why: "`[5, 3, 8, 1, 4]` is level-by-level (breadth-first). Pre-order finishes the whole left subtree (3, 1, 4) before visiting 8." },
          { text: "pre-order `[1, 4, 3, 8, 5]`, in-order `[1, 3, 4, 5, 8]`", why: "`[1, 4, 3, 8, 5]` is post-order (children before the node)." },
        ],
      },
      {
        id: "tree-treeFold-args",
        source: "HW 5 B4.5",
        prompt: "In `treeFold f base (Node (l, x, r))`, what does `f` receive?",
        code: FOLD,
        options: [
          { text: "The folded result of `l`, the value `x`, and the folded result of `r`", correct: true, why: "treeFold works bottom-up: both subtrees are folded first, and `f` combines those two results with the node's value." },
          { text: "The subtrees `l` and `r` themselves, plus `x`", why: "`f` never sees raw subtrees; treeFold has already reduced them to results of the same type as `base`." },
          { text: "Only `x` and an accumulator, like a list fold", why: "Tree nodes have two children, so `f` gets two results plus the value: a triple." },
          { text: "The value `x` and `base`", why: "`base` is only used at the Leaf positions. At a Node, `f` gets the subtrees' results." },
        ],
      },
      {
        id: "tree-treeFold-type",
        source: "HW 5 B4.5",
        prompt: "What is the type of `treeFold`?",
        mono: true,
        options: [
          { text: "('a * 'b * 'a -> 'a) -> 'a -> 'b tree -> 'a", correct: true, why: "`'b` is the element type of the tree and `'a` is the result type. `f` takes (left result, value, right result) and returns a result; `base` is a result; the answer is a result." },
          { text: "('a * 'a * 'a -> 'a) -> 'a -> 'a tree -> 'a", why: "The result type need not match the element type. `height` folds a `string tree` to an `int`." },
          { text: "('b * 'a -> 'a) -> 'a -> 'b tree -> 'a", why: "That's a list-fold callback shape. A tree node gives `f` two subtree results, not one." },
          { text: "('a * 'b * 'a -> 'a) -> 'b tree -> 'a -> 'a", why: "The base comes before the tree: `treeFold f base t`." },
        ],
      },
      {
        id: "tree-height-callback",
        source: "HW 5 B4.6",
        prompt: "Which `treeFold` call computes `height` (Leaf = 0, single node = 1, `height t = 3`)?",
        mono: true,
        options: [
          { text: "treeFold (fn (l, _, r) => 1 + (if l > r then l else r)) 0 t", correct: true, why: "Each node is one more than its taller subtree. Leaves contribute 0. For `t`: leaves 0, nodes 1/4/8 are 1, node 3 is 2, root is 3." },
          { text: "treeFold (fn (l, _, r) => l + 1 + r) 0 t", why: "That counts all nodes (5 for `t`), not the longest path." },
          { text: "treeFold (fn (l, _, r) => 1 + (if l > r then l else r)) 1 t", why: "Base 1 makes `height Leaf = 1` and adds one to every answer (`height t` would be 4)." },
          { text: "treeFold (fn (l, _, r) => if l > r then l else r) 0 t", why: "Without the `1 +`, the result never grows past the base: always 0." },
        ],
      },
      {
        id: "tree-sum-and-count",
        source: "HW 5 B4.5 examples",
        prompt: "For `t` (values 5, 3, 8, 1, 4), what are `treeFold (fn (l, x, r) => l + x + r) 0 t` and `treeFold (fn (l, _, r) => l + 1 + r) 0 t`?",
        code: T,
        options: [
          { text: "21 and 5", correct: true, why: "The first adds every value: 1 + 3 + 4 + 5 + 8 = 21 (sumTree). The second adds 1 per node instead of the value: 5 nodes." },
          { text: "21 and 6", why: "6 is the number of Leaf positions. Each Node adds 1; leaves add the base 0." },
          { text: "5 and 21", why: "These are swapped: the callback using `x` sums values, and the one using `1` counts." },
          { text: "21 and 3", why: "3 is the height. Counting adds 1 at EVERY node, not just along the longest path." },
        ],
      },
      {
        id: "tree-count-leaves",
        source: "treeFold reasoning",
        prompt: "What is `treeFold (fn (l, _, r) => l + r) 1 t`?",
        code: T,
        mono: true,
        options: [
          { text: "6", correct: true, why: "Every Leaf position contributes the base 1, and nodes just add their children's counts. This counts Leaf positions. A binary tree with n nodes has n + 1 of them: 5 + 1 = 6." },
          { text: "5", why: "Nodes don't add anything themselves here; only the Leaf positions (base 1) are counted." },
          { text: "1", why: "The base is used at every Leaf position, not just once." },
          { text: "21", why: "The callback ignores the values (`_`), so they're never added." },
        ],
      },
      {
        id: "tree-inorder-def",
        source: "HW 5 B4.2",
        prompt: "Which recursive definition implements `inorder`?",
        mono: true,
        options: [
          { text: "fun inorder Leaf = [] | inorder (Node (l, x, r)) = inorder l @ [x] @ inorder r", correct: true, why: "Left subtree's list, then the value (as a one-element list), then the right subtree's list, joined with `@`." },
          { text: "fun inorder Leaf = [] | inorder (Node (l, x, r)) = inorder l @ x @ inorder r", why: "`@` joins two lists, but `x` is a single value. Wrap it: `[x]` (or use `x :: inorder r`)." },
          { text: "fun inorder Leaf = [] | inorder (Node (l, x, r)) = x :: inorder l @ inorder r", why: "Value first is pre-order." },
          { text: "fun inorder Leaf = [Leaf] | inorder (Node (l, x, r)) = inorder l @ [x] @ inorder r", why: "Leaf represents an empty tree, so it should contribute no values: `[]`. `[Leaf]` also doesn't type-check with the values." },
        ],
      },
      {
        id: "tree-sumTree-def",
        source: "HW 5 B4.1",
        prompt: "Which implements `sumTree : int tree -> int`?",
        mono: true,
        options: [
          { text: "fun sumTree Leaf = 0 | sumTree (Node (l, x, r)) = sumTree l + x + sumTree r", correct: true, why: "An empty tree sums to 0. A node's sum is its value plus the sums of both subtrees." },
          { text: "fun sumTree Leaf = 0 | sumTree (Node (l, x, r)) = l + x + r", why: "`l` and `r` are trees, not ints. You need recursive calls to turn them into sums." },
          { text: "fun sumTree Leaf = 1 | sumTree (Node (l, x, r)) = sumTree l + x + sumTree r", why: "Base 1 adds 1 for every Leaf position (6 extra for `t`, giving 27)." },
          { text: "fun sumTree (Node (l, x, r)) = sumTree l + x + sumTree r", why: "With no Leaf case, recursion eventually reaches a Leaf and raises `Match`." },
        ],
      },
      {
        id: "tree-insert-path",
        source: "HW 5 B4.3",
        prompt: "Inserting 6 into the BST `t` with the HW 5 `insert`: where does 6 end up?",
        code: T,
        options: [
          { text: "As the left child of 8", correct: true, why: "6 > 5, go right to 8. 6 < 8, go left, which is a Leaf, so a new `Node (Leaf, 6, Leaf)` goes there." },
          { text: "As the right child of 8", why: "6 is smaller than 8, so it goes into 8's LEFT subtree." },
          { text: "As the right child of 4", why: "6 > 5 at the root, so insertion goes into the root's right subtree; it never visits 3 or 4." },
          { text: "As the new root", why: "BST insertion always adds a new leaf-level node. The root never changes." },
        ],
      },
      {
        id: "tree-insert-duplicate",
        source: "HW 5 B4.3",
        prompt: "What does HW 5's `insert (4, t)` do, given that 4 is already in `t`?",
        options: [
          { text: "Returns the tree unchanged", correct: true, why: "The spec says: if equal, return the tree unchanged. So `inorder (insert (4, t))` is still `[1, 3, 4, 5, 8]`." },
          { text: "Adds a second 4 as the left child of the existing 4", why: "The spec's equal case keeps the tree the same; no duplicates are stored." },
          { text: "Raises an exception", why: "Equality is an ordinary case, handled by returning the tree as-is." },
          { text: "Returns NONE", why: "insert returns an `int tree`, not an option." },
        ],
      },
      {
        id: "tree-insert-def",
        source: "HW 5 B4.3",
        prompt: "Which implements `insert : int * int tree -> int tree` for a BST?",
        mono: true,
        options: [
          { text: "fun insert (v, Leaf) = Node (Leaf, v, Leaf) | insert (v, Node (l, x, r)) = if v < x then Node (insert (v, l), x, r) else if v > x then Node (l, x, insert (v, r)) else Node (l, x, r)", correct: true, why: "At a Leaf, make a new node. Otherwise recurse into the correct side and REBUILD the node around the new subtree. Equal values leave the tree unchanged." },
          { text: "fun insert (v, Leaf) = Node (Leaf, v, Leaf) | insert (v, Node (l, x, r)) = if v < x then insert (v, l) else if v > x then insert (v, r) else Node (l, x, r)", why: "This recurses but forgets to rebuild the parent node, so it returns only the modified subtree and throws away the rest of the tree." },
          { text: "fun insert (v, Leaf) = Leaf | insert (v, Node (l, x, r)) = if v < x then Node (insert (v, l), x, r) else if v > x then Node (l, x, insert (v, r)) else Node (l, x, r)", why: "Returning Leaf at a Leaf means the value is never actually added." },
          { text: "fun insert (v, Leaf) = Node (Leaf, v, Leaf) | insert (v, Node (l, x, r)) = if v > x then Node (insert (v, l), x, r) else if v < x then Node (l, x, insert (v, r)) else Node (l, x, r)", why: "The comparisons are flipped: larger values go left, which breaks the BST property." },
        ],
        explain: "Trees are immutable: \"changing\" a tree means building a new node on the path from the root down to the change.",
      },
      {
        id: "tree-foldl-insert",
        source: "HW 5 B4.3 note",
        prompt: "Why does `foldl insert Leaf [5, 3, 8, 1, 4]` work and build `t`?",
        options: [
          { text: "`insert` takes `(value, tree)`, matching foldl's `(element, accumulator)` callback, and foldl inserts 5 first so it becomes the root", correct: true, why: "The accumulator is the tree built so far, starting from Leaf. Inserting 5, 3, 8, 1, 4 in that order reproduces `t` exactly." },
          { text: "foldl sorts the list before inserting", why: "foldl doesn't sort; it processes in list order. The BST insert logic places each value." },
          { text: "It wouldn't work; insert must be curried to use with foldl", why: "It's the opposite: fold callbacks take a pair, and `insert` already takes a pair." },
          { text: "foldl inserts 4 first, but the shape doesn't matter", why: "That's foldr (which visits 4 first). With foldr the root would be 4, a different shape from `t`." },
        ],
      },
      {
        id: "tree-foldr-insert",
        source: "HW 5 B4.3 variant",
        prompt: "What is the root of `foldr insert Leaf [5, 3, 8, 1, 4]`?",
        mono: true,
        options: [
          { text: "4", correct: true, why: "foldr processes the list from the right, so 4 is inserted first into the empty tree and becomes the root." },
          { text: "5", why: "5 is the first element, and it would be the root with foldl. foldr starts from the other end." },
          { text: "1", why: "Insertion doesn't pick the smallest as root; the first value inserted becomes the root." },
          { text: "3", why: "The root is whichever value is inserted first, and foldr inserts 4 first." },
        ],
      },
      {
        id: "tree-treeMap-def",
        source: "HW 5 B4.4",
        prompt: "Which implements `treeMap : ('a -> 'b) -> 'a tree -> 'b tree`?",
        mono: true,
        options: [
          { text: "fun treeMap f Leaf = Leaf | treeMap f (Node (l, x, r)) = Node (treeMap f l, f x, treeMap f r)", correct: true, why: "Apply `f` to the stored value and recurse into both subtrees, rebuilding the same shape." },
          { text: "fun treeMap f Leaf = Leaf | treeMap f (Node (l, x, r)) = Node (f l, f x, f r)", why: "`f` works on values, not trees. Applying it to subtrees `l` and `r` is a type error; recurse with `treeMap f` instead." },
          { text: "fun treeMap f Leaf = [] | treeMap f (Node (l, x, r)) = treeMap f l @ [f x] @ treeMap f r", why: "This produces a list (in-order of mapped values), not a tree with the same shape." },
          { text: "fun treeMap f Leaf = Leaf | treeMap f (Node (l, x, r)) = Node (treeMap f r, f x, treeMap f l)", why: "This swaps the subtrees, mirroring the tree. treeMap must keep the shape." },
        ],
      },
      {
        id: "tree-treeMap-via-fold",
        source: "HW 5 B4 extension",
        prompt: "Which expression behaves like `treeMap f t`, using `treeFold` only?",
        mono: true,
        options: [
          { text: "treeFold (fn (l, x, r) => Node (l, f x, r)) Leaf t", correct: true, why: "The subtree results `l` and `r` are already mapped trees, so rebuild a Node with them and `f x`. Leaf positions stay Leaf." },
          { text: "treeFold (fn (l, x, r) => Node (l, f x, r)) [] t", why: "The base must be a tree (`Leaf`), since every result is a tree. `[]` is a list." },
          { text: "treeFold (fn (l, x, r) => f x) Leaf t", why: "This throws away the subtree results and returns a single value, not a tree." },
          { text: "treeFold (fn (l, x, r) => Node (treeMap f l, f x, treeMap f r)) Leaf t", why: "`l` and `r` are already results (trees of mapped values); mapping them again is redundant and uses treeMap besides." },
        ],
      },
      {
        id: "tree-mirror",
        source: "treeFold reasoning",
        prompt: "What is `inorder (treeFold (fn (l, x, r) => Node (r, x, l)) Leaf t)`?",
        code: T,
        mono: true,
        options: [
          { text: "[8, 5, 4, 3, 1]", correct: true, why: "The callback swaps left and right at every node, mirroring the tree. In-order of a mirrored BST is the sorted order reversed." },
          { text: "[1, 3, 4, 5, 8]", why: "That's `inorder t`. This callback swaps `l` and `r`, so the left-to-right order is reversed." },
          { text: "[5, 8, 3, 4, 1]", why: "That's the pre-order of the mirrored tree. The question asks for in-order." },
          { text: "Type error", why: "`Node (r, x, l)` is a tree, and `Leaf` is a tree: the types agree." },
        ],
      },
      {
        id: "tree-bst-check",
        source: "Practice exam P6 BST definition",
        prompt: "Which tree is a valid binary search tree?",
        mono: true,
        options: [
          { text: "Node (Node (Leaf, 2, Leaf), 5, Node (Node (Leaf, 6, Leaf), 7, Leaf))", correct: true, why: "Left of 5: only 2 (smaller). Right of 5: 7 and 6 (both larger), and 6 is correctly to the left of 7." },
          { text: "Node (Node (Leaf, 6, Leaf), 5, Node (Leaf, 8, Leaf))", why: "6 is in the LEFT subtree of 5 but is larger than 5." },
          { text: "Node (Node (Leaf, 2, Node (Leaf, 9, Leaf)), 5, Leaf)", why: "9 is to the right of 2 (fine locally) but it's inside 5's LEFT subtree, and 9 > 5. The property applies to whole subtrees, not just children." },
          { text: "Node (Node (Leaf, 8, Leaf), 5, Node (Leaf, 2, Leaf))", why: "This has the order backwards: the larger value is on the left." },
        ],
      },
      {
        id: "tree-leaf-meaning",
        source: "HW 5 B4",
        prompt: "In `datatype 'a tree = Leaf | Node of 'a tree * 'a * 'a tree`, what does `Leaf` represent?",
        options: [
          { text: "An empty tree with no value", correct: true, why: "Leaf carries no data. A node with one value and no children is written `Node (Leaf, x, Leaf)`." },
          { text: "A node holding one value with no children", why: "That's `Node (Leaf, x, Leaf)`. Leaf itself holds nothing; it has no `of`." },
          { text: "The root of the tree", why: "The root is the outermost Node. Leaf is used wherever a subtree is empty." },
          { text: "An error value", why: "Leaf is a normal, valid tree (the empty one). `sumTree Leaf = 0`, `inorder Leaf = []`." },
        ],
      },
      {
        id: "tree-height-single",
        source: "HW 5 B4.6",
        prompt: "Using the HW 5 definition of height, what are `height Leaf`, `height (Node (Leaf, 9, Leaf))`, and `height t`?",
        code: T,
        options: [
          { text: "0, 1, and 3", correct: true, why: "Height counts nodes on the longest root-to-Leaf path. Leaf has none; a single node has one; `t`'s longest path is 5 → 3 → 1 (or → 4), three nodes." },
          { text: "1, 2, and 4", why: "This counts Leaf as height 1. The HW defines `height Leaf = 0`." },
          { text: "0, 1, and 5", why: "5 is the total number of nodes. Height follows only the longest single path." },
          { text: "0, 0, and 2", why: "This counts edges instead of nodes. HW 5 counts nodes, so a single node has height 1." },
        ],
      },
      {
        id: "tree-incall",
        source: "Lecture 8 (incall)",
        prompt: "With the lecture's `incall`, what is `incall (Node (Node (Leaf, 1, Leaf), 2, Node (Leaf, 3, Leaf)))`?",
        code: "fun incall Leaf = Leaf\n  | incall (Node (x, y, z)) = Node (incall x, y + 1, incall z);",
        mono: true,
        options: [
          { text: "Node (Node (Leaf, 2, Leaf), 3, Node (Leaf, 4, Leaf))", correct: true, why: "Every value goes up by 1 and the shape stays the same. Here the pattern variables are named `x, y, z`, but they're still (left, value, right)." },
          { text: "Node (Node (Leaf, 1, Leaf), 3, Node (Leaf, 3, Leaf))", why: "The recursion also processes the subtrees, so 1 and 3 become 2 and 4." },
          { text: "[2, 3, 4]", why: "incall rebuilds a tree with `Node`; it doesn't return a list." },
          { text: "9", why: "That's the sum of the incremented values. incall returns a tree." },
        ],
      },
      {
        id: "tree-reverse-inorder-fold",
        source: "treeFold reasoning",
        prompt: "What is `treeFold (fn (l, x, r) => r @ [x] @ l) [] t`?",
        code: T,
        mono: true,
        options: [
          { text: "[8, 5, 4, 3, 1]", correct: true, why: "Right subtree's list, then the node, then the left: reverse in-order. For a BST that's descending order." },
          { text: "[1, 3, 4, 5, 8]", why: "That's `l @ [x] @ r`. Here `r` comes first." },
          { text: "[5, 8, 3, 4, 1]", why: "The node's value is in the middle, not first, so this isn't a pre-order variant." },
          { text: "[8, 4, 1, 3, 5]", why: "Work bottom-up: node 3's result is `[4] @ [3] @ [1] = [4, 3, 1]`; root: `[8] @ [5] @ [4, 3, 1]`." },
        ],
      },
    ],
  });
})();

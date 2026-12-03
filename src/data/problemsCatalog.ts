import type { ProblemRecord } from "@/lib/types";

export const PROBLEMS_CATALOG: ProblemRecord[] = [
  // =========================================================================
  // TRACK 1: NUMPY (Adapted from rougier/numpy-100 — MIT License)
  // =========================================================================
  {
    id: "prob-np-001",
    slug: "numpy-negate-range-in-place",
    ordinal: 1,
    title: "Negate Elements Within an Exclusive Interval",
    track: "numpy",
    difficulty: "easy",
    complexityScore: 1,
    tags: ["Indexing", "Boolean Masking"],
    sourceRepo: "rougier/numpy-100",
    sourceUrl: "https://github.com/rougier/numpy-100",
    license: "MIT",
    attributionText: "Adapted from Nicolas P. Rougier's numpy-100 Exercise #25",
    descriptionMd: `Given a 1D NumPy integer array \`arr\`, return a **new** array where every element strictly greater than \`3\` and strictly less than \`8\` is negated ($x \\mapsto -x$).

### Requirements
- Do not mutate the original input array in place.
- Preserve the original \`int64\` dtype and element ordering.
- Handle empty arrays cleanly.`,
    schemaPreview: {
      kind: "ndarray",
      entities: [
        {
          name: "arr",
          shape: [10],
          summary: "1D integer array containing values in [0, 12].",
          sampleRows: [
            { idx: 0, value: 1 },
            { idx: 1, value: 4 },
            { idx: 2, value: 6 },
            { idx: 3, value: 8 },
            { idx: 4, value: 10 },
          ],
        },
      ],
    },
    starterCode: `import numpy as np

def solve(arr: np.ndarray) -> np.ndarray:
    # Return a copy with elements in (3, 8) negated
    pass
`,
    setupCode: `import numpy as np`,
    solutionCode: `import numpy as np

def solve(arr: np.ndarray) -> np.ndarray:
    out = np.array(arr, dtype=np.int64, copy=True)
    mask = (out > 3) & (out < 8)
    out[mask] *= -1
    return out
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Start with `out = arr.copy()` so the caller's array is never mutated.",
      "Combine conditions using bitwise `&` with parentheses: `(out > 3) & (out < 8)`.",
    ],
    editorialMd: `### Vectorized Boolean Masking
In NumPy, chained Python comparisons like \`3 < out < 8\` raise a \`ValueError\` because truth values of arrays are ambiguous. Instead, construct a boolean mask with \`(out > 3) & (out < 8)\` and multiply masked entries by \`-1\` in $O(N)$ C-speed time.`,
    testCases: [
      {
        id: "np-001-c1",
        ordinal: 1,
        label: "Standard 0..10 Range",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `arr = np.arange(11, dtype=np.int64)`,
        expectedCode: `__actual__ = __user_ns__["solve"](arr.copy())
__expected__ = np.array([0, 1, 2, 3, -4, -5, -6, -7, 8, 9, 10], dtype=np.int64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-6,
        atol: 1e-6,
        visibleInputSummary: "arr = np.arange(11)",
        visibleExpectedSummary: "[0, 1, 2, 3, -4, -5, -6, -7, 8, 9, 10]",
      },
      {
        id: "np-001-c2",
        ordinal: 2,
        label: "Boundary Values 3 and 8",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `arr = np.array([3, 4, 7, 8, -5], dtype=np.int64)`,
        expectedCode: `__actual__ = __user_ns__["solve"](arr.copy())
__expected__ = np.array([3, -4, -7, 8, -5], dtype=np.int64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-6,
        atol: 1e-6,
        visibleInputSummary: "arr = np.array([3, 4, 7, 8, -5])",
        visibleExpectedSummary: "[3, -4, -7, 8, -5]",
      },
      {
        id: "np-001-c3",
        ordinal: 3,
        label: "Empty & Repeated Elements",
        isHidden: true,
        assertionType: "ndarray_allclose",
        caseSetupCode: `arr = np.array([5, 5, 3, 8, 6], dtype=np.int64)`,
        expectedCode: `__actual__ = __user_ns__["solve"](arr.copy())
__expected__ = np.array([-5, -5, 3, 8, -6], dtype=np.int64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-6,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-np-002",
    slug: "numpy-checkerboard-matrix",
    ordinal: 2,
    title: "Construct an N x N Checkerboard Matrix",
    track: "numpy",
    difficulty: "easy",
    complexityScore: 2,
    tags: ["Indexing", "Slicing"],
    sourceRepo: "rougier/numpy-100",
    sourceUrl: "https://github.com/rougier/numpy-100",
    license: "MIT",
    attributionText: "Adapted from Nicolas P. Rougier's numpy-100 Exercise #19",
    descriptionMd: `Write a function \`solve(n: int) -> np.ndarray\` that returns an \`n x n\` matrix of \`int64\` zeros and ones in an alternating checkerboard pattern, where cell \`(0, 0)\` is \`0\` and cell \`(0, 1)\` is \`1\`.

### Mathematical Form
$$M_{i,j} = (i + j) \\bmod 2$$`,
    schemaPreview: {
      kind: "ndarray",
      entities: [
        {
          name: "n",
          shape: [1],
          summary: "Positive integer matrix dimension (e.g., n = 4 or n = 8).",
        },
      ],
    },
    starterCode: `import numpy as np

def solve(n: int) -> np.ndarray:
    # Return an (n, n) int64 checkerboard matrix with M[0, 0] == 0
    pass
`,
    setupCode: `import numpy as np`,
    solutionCode: `import numpy as np

def solve(n: int) -> np.ndarray:
    board = np.zeros((n, n), dtype=np.int64)
    board[1::2, ::2] = 1
    board[::2, 1::2] = 1
    return board
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Preallocate with `np.zeros((n, n), dtype=np.int64)`.",
      "Use strided slicing `board[1::2, ::2] = 1` and `board[::2, 1::2] = 1`.",
    ],
    editorialMd: `### Strided Slice Assignment
Two strided slice writes fill odd-row/even-column and even-row/odd-column coordinates without allocating intermediate index grids. Time complexity is $O(N^2)$ with minimal memory overhead.`,
    testCases: [
      {
        id: "np-002-c1",
        ordinal: 1,
        label: "4x4 Checkerboard",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `n = 4`,
        expectedCode: `__actual__ = __user_ns__["solve"](n)
__expected__ = np.array([[0,1,0,1],[1,0,1,0],[0,1,0,1],[1,0,1,0]], dtype=np.int64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-6,
        atol: 1e-6,
        visibleInputSummary: "n = 4",
        visibleExpectedSummary: "4x4 alternating 0/1 int64 matrix",
      },
      {
        id: "np-002-c2",
        ordinal: 2,
        label: "Odd Dimension 5x5",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `n = 5`,
        expectedCode: `__actual__ = __user_ns__["solve"](n)
__expected__ = ((np.arange(n)[:, None] + np.arange(n)[None, :]) % 2).astype(np.int64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-6,
        atol: 1e-6,
        visibleInputSummary: "n = 5",
        visibleExpectedSummary: "5x5 alternating 0/1 int64 matrix",
      },
      {
        id: "np-002-c3",
        ordinal: 3,
        label: "Single Cell 1x1",
        isHidden: true,
        assertionType: "ndarray_allclose",
        caseSetupCode: `n = 1`,
        expectedCode: `__actual__ = __user_ns__["solve"](n)
__expected__ = np.array([[0]], dtype=np.int64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-6,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-np-003",
    slug: "numpy-nearest-scalar-lookup",
    ordinal: 3,
    title: "Find Nearest Value in Array to a Target Scalar",
    track: "numpy",
    difficulty: "easy",
    complexityScore: 2,
    tags: ["Vectorization", "Argmin"],
    sourceRepo: "rougier/numpy-100",
    sourceUrl: "https://github.com/rougier/numpy-100",
    license: "MIT",
    attributionText: "Adapted from Nicolas P. Rougier's numpy-100 Exercise #50",
    descriptionMd: `Given a 1D float array \`arr\` and a scalar \`target\`, return the element in \`arr\` that minimizes $|x - \\text{target}|$. If two elements are equally close, return the one appearing first in \`arr\`.`,
    schemaPreview: {
      kind: "ndarray",
      entities: [
        {
          name: "arr",
          shape: [6],
          summary: "1D float64 array of candidate values.",
          sampleRows: [
            { idx: 0, value: 1.2 },
            { idx: 1, value: 3.7 },
            { idx: 2, value: 5.1 },
            { idx: 3, value: 8.9 },
          ],
        },
      ],
    },
    starterCode: `import numpy as np

def solve(arr: np.ndarray, target: float) -> float:
    # Return the element in arr closest to target
    pass
`,
    setupCode: `import numpy as np`,
    solutionCode: `import numpy as np

def solve(arr: np.ndarray, target: float) -> float:
    a = np.asarray(arr, dtype=np.float64)
    idx = int(np.argmin(np.abs(a - target)))
    return float(a[idx])
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Compute absolute differences with `np.abs(arr - target)`.",
      "`np.argmin` deterministically returns the first index in the event of a tie.",
    ],
    editorialMd: `### Vectorized Distance + Argmin
\`np.abs(a - target)\` computes all distances in one vectorized pass, and \`np.argmin\` selects the first minimum index in $O(N)$ time without sorting.`,
    testCases: [
      {
        id: "np-003-c1",
        ordinal: 1,
        label: "Standard Float Lookup",
        isHidden: false,
        assertionType: "scalar_equal",
        caseSetupCode: `arr = np.array([1.2, 3.7, 5.1, 8.9]); target = 4.2`,
        expectedCode: `__actual__ = __user_ns__["solve"](arr, target)
__expected__ = 3.7`,
        checkOrder: true,
        checkDtype: false,
        rtol: 1e-5,
        atol: 1e-6,
        visibleInputSummary: "arr = [1.2, 3.7, 5.1, 8.9], target = 4.2",
        visibleExpectedSummary: "3.7",
      },
      {
        id: "np-003-c2",
        ordinal: 2,
        label: "Exact Tie Returns First",
        isHidden: false,
        assertionType: "scalar_equal",
        caseSetupCode: `arr = np.array([10.0, 4.0, 6.0, 2.0]); target = 5.0`,
        expectedCode: `__actual__ = __user_ns__["solve"](arr, target)
__expected__ = 4.0`,
        checkOrder: true,
        checkDtype: false,
        rtol: 1e-5,
        atol: 1e-6,
        visibleInputSummary: "arr = [10.0, 4.0, 6.0, 2.0], target = 5.0",
        visibleExpectedSummary: "4.0",
      },
      {
        id: "np-003-c3",
        ordinal: 3,
        label: "Negative Values",
        isHidden: true,
        assertionType: "scalar_equal",
        caseSetupCode: `arr = np.array([-12.5, -3.2, -1.1, 0.5]); target = -2.5`,
        expectedCode: `__actual__ = __user_ns__["solve"](arr, target)
__expected__ = -3.2`,
        checkOrder: true,
        checkDtype: false,
        rtol: 1e-5,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-np-004",
    slug: "numpy-row-l2-normalization",
    ordinal: 4,
    title: "Safe Row-Wise L2 Normalization",
    track: "numpy",
    difficulty: "medium",
    complexityScore: 4,
    tags: ["Broadcasting", "Linear Algebra", "Edge Cases"],
    sourceRepo: "rougier/numpy-100",
    sourceUrl: "https://github.com/rougier/numpy-100",
    license: "MIT",
    attributionText: "Adapted from Nicolas P. Rougier's numpy-100 Exercise #22",
    descriptionMd: `Given a 2D numerical matrix $X \\in \\mathbb{R}^{m \\times n}$, normalize every row $x_i$ to unit Euclidean ($L_2$) norm:

$$\\hat{x}_i = \\begin{cases} \\dfrac{x_i}{\\|x_i\\|_2} & \\text{if } \\|x_i\\|_2 > 0 \\\\ \\mathbf{0} & \\text{if } \\|x_i\\|_2 = 0 \\end{cases}$$

### Requirements
- Return a \`float64\` NumPy array of the exact same shape.
- Zero-norm rows must remain all zeros (never \`NaN\` or \`inf\`).`,
    schemaPreview: {
      kind: "ndarray",
      entities: [
        {
          name: "X",
          shape: [3, 3],
          summary: "2D matrix possibly containing all-zero rows.",
          sampleRows: [
            { col_0: 3.0, col_1: 4.0, col_2: 0.0 },
            { col_0: 0.0, col_1: 0.0, col_2: 0.0 },
            { col_0: 1.0, col_1: 2.0, col_2: 2.0 },
          ],
        },
      ],
    },
    starterCode: `import numpy as np

def solve(X: np.ndarray) -> np.ndarray:
    # Normalize each row to unit L2 norm while keeping zero rows as zeros
    pass
`,
    setupCode: `import numpy as np`,
    solutionCode: `import numpy as np

def solve(X: np.ndarray) -> np.ndarray:
    arr = np.asarray(X, dtype=np.float64)
    norms = np.linalg.norm(arr, axis=1, keepdims=True)
    safe_norms = np.where(norms == 0.0, 1.0, norms)
    return arr / safe_norms
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Compute row norms with `np.linalg.norm(arr, axis=1, keepdims=True)` so broadcasting works across columns.",
      "Replace `0.0` norms with `1.0` via `np.where(norms == 0.0, 1.0, norms)` before dividing.",
    ],
    editorialMd: `### Safe Broadcasting Without Division-by-Zero
Using \`keepdims=True\` yields an \`(m, 1)\` norm vector that broadcasts cleanly against \`(m, n)\`. Replacing zero norms with \`1.0\` avoids runtime division warnings and guarantees zero rows map cleanly to \`0.0\`.`,
    testCases: [
      {
        id: "np-004-c1",
        ordinal: 1,
        label: "Includes Zero Row",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `X = np.array([[3.0, 4.0, 0.0], [0.0, 0.0, 0.0], [1.0, 2.0, 2.0]])`,
        expectedCode: `__actual__ = __user_ns__["solve"](X)
__expected__ = np.array([[0.6, 0.8, 0.0], [0.0, 0.0, 0.0], [1/3, 2/3, 2/3]], dtype=np.float64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "X = [[3, 4, 0], [0, 0, 0], [1, 2, 2]]",
        visibleExpectedSummary: "[[0.6, 0.8, 0.0], [0.0, 0.0, 0.0], [0.3333, 0.6667, 0.6667]]",
      },
      {
        id: "np-004-c2",
        ordinal: 2,
        label: "Negative Coordinates",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `X = np.array([[-6.0, 8.0], [5.0, -12.0]])`,
        expectedCode: `__actual__ = __user_ns__["solve"](X)
__expected__ = np.array([[-0.6, 0.8], [5/13, -12/13]], dtype=np.float64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "X = [[-6, 8], [5, -12]]",
        visibleExpectedSummary: "[[-0.6, 0.8], [0.3846, -0.9231]]",
      },
      {
        id: "np-004-c3",
        ordinal: 3,
        label: "Integer Matrix Input",
        isHidden: true,
        assertionType: "ndarray_allclose",
        caseSetupCode: `X = np.array([[0, 0], [8, 15]], dtype=np.int64)`,
        expectedCode: `__actual__ = __user_ns__["solve"](X)
__expected__ = np.array([[0.0, 0.0], [8/17, 15/17]], dtype=np.float64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-np-005",
    slug: "numpy-pairwise-euclidean-distance",
    ordinal: 5,
    title: "Vectorized Pairwise Euclidean Distance Matrix",
    track: "numpy",
    difficulty: "hard",
    complexityScore: 6,
    tags: ["Broadcasting", "Linear Algebra", "Vectorization"],
    sourceRepo: "rougier/numpy-100",
    sourceUrl: "https://github.com/rougier/numpy-100",
    license: "MIT",
    attributionText: "Adapted from Nicolas P. Rougier's numpy-100 Exercise #52",
    descriptionMd: `Given two 2D point clouds $A \\in \\mathbb{R}^{m \\times d}$ and $B \\in \\mathbb{R}^{n \\times d}$, compute the $m \\times n$ pairwise Euclidean distance matrix $D$ where:

$$D_{i,j} = \\sqrt{\\sum_{k=1}^{d} (A_{i,k} - B_{j,k})^2}$$

### Constraints
- Do not use \`scipy\` or nested Python loops.
- Clip any tiny negative floating-point rounding residuals before taking the square root.`,
    schemaPreview: {
      kind: "ndarray",
      entities: [
        { name: "A", shape: [2, 2], summary: "Query coordinates (m x d)." },
        { name: "B", shape: [3, 2], summary: "Reference coordinates (n x d)." },
      ],
    },
    starterCode: `import numpy as np

def solve(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    # Return the (m, n) pairwise Euclidean distance matrix
    pass
`,
    setupCode: `import numpy as np`,
    solutionCode: `import numpy as np

def solve(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    A = np.asarray(A, dtype=np.float64)
    B = np.asarray(B, dtype=np.float64)
    diff = A[:, None, :] - B[None, :, :]
    return np.sqrt(np.sum(diff * diff, axis=-1))
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Expand dimensions to `(m, 1, d)` and `(1, n, d)` so broadcasting produces `(m, n, d)` coordinate differences.",
      "Square and sum along `axis=-1`, then apply `np.sqrt`.",
    ],
    editorialMd: `### 3D Broadcasting vs Dot-Product Expansion
Broadcasting \`A[:, None, :] - B[None, :, :]\` is numerically stable (zero catastrophic cancellation when $A_i = B_j$) and works for arbitrary feature dimension $d$.`,
    testCases: [
      {
        id: "np-005-c1",
        ordinal: 1,
        label: "2D Plane Points",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `A = np.array([[0.0, 0.0], [3.0, 4.0]]); B = np.array([[0.0, 0.0], [3.0, 0.0], [0.0, 4.0]])`,
        expectedCode: `__actual__ = __user_ns__["solve"](A, B)
__expected__ = np.array([[0.0, 3.0, 4.0], [5.0, 4.0, 3.0]], dtype=np.float64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "A = [[0,0],[3,4]], B = [[0,0],[3,0],[0,4]]",
        visibleExpectedSummary: "[[0, 3, 4], [5, 4, 3]]",
      },
      {
        id: "np-005-c2",
        ordinal: 2,
        label: "3D Coordinates",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `A = np.array([[1.0, 2.0, 2.0]]); B = np.array([[0.0, 0.0, 0.0], [1.0, 2.0, 2.0]])`,
        expectedCode: `__actual__ = __user_ns__["solve"](A, B)
__expected__ = np.array([[3.0, 0.0]], dtype=np.float64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "A = [[1, 2, 2]], B = [[0, 0, 0], [1, 2, 2]]",
        visibleExpectedSummary: "[[3.0, 0.0]]",
      },
      {
        id: "np-005-c3",
        ordinal: 3,
        label: "Identical Clouds Zero Diagonal",
        isHidden: true,
        assertionType: "ndarray_allclose",
        caseSetupCode: `rng = np.random.default_rng(42); A = rng.normal(size=(4, 5)); B = A.copy()`,
        expectedCode: `__actual__ = __user_ns__["solve"](A, B)
diff = A[:, None, :] - B[None, :, :]
__expected__ = np.sqrt(np.sum(diff * diff, axis=-1))`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },

  // =========================================================================
  // TRACK 2: PANDAS (Adapted from ajcr/100-pandas-puzzles & guipsamora/pandas_exercises)
  // =========================================================================
  {
    id: "prob-pd-006",
    slug: "pandas-filter-sort-animals",
    ordinal: 6,
    title: "Multi-Condition Filter & Multi-Key Sort",
    track: "pandas",
    difficulty: "easy",
    complexityScore: 2,
    tags: ["Indexing", "Filtering", "Sorting"],
    sourceRepo: "ajcr/100-pandas-puzzles",
    sourceUrl: "https://github.com/ajcr/100-pandas-puzzles",
    license: "BSD-3-Clause",
    attributionText: "Adapted from Alex Riley's 100-pandas-puzzles (#11, #18)",
    descriptionMd: `Given a veterinary \`df\` DataFrame with columns \`animal\`, \`age\`, \`visits\`, and \`priority\`, select all rows where:
1. \`animal\` is \`"cat"\`
2. \`age\` is strictly less than \`3.0\` (excluding \`NaN\` ages)

Sort the resulting rows by \`age\` **descending**, then \`visits\` **ascending**, and reset the index (\`drop=True\`).`,
    schemaPreview: {
      kind: "dataframe",
      entities: [
        {
          name: "df",
          shape: [6, 4],
          columns: [
            { name: "animal", dtype: "object" },
            { name: "age", dtype: "float64", nullable: true },
            { name: "visits", dtype: "int64" },
            { name: "priority", dtype: "object" },
          ],
          sampleRows: [
            { animal: "cat", age: 2.5, visits: 1, priority: "yes" },
            { animal: "cat", age: 0.5, visits: 2, priority: "no" },
            { animal: "dog", age: 2.0, visits: 3, priority: "yes" },
            { animal: "cat", age: null, visits: 1, priority: "no" },
          ],
        },
      ],
    },
    starterCode: `import pandas as pd

def solve(df: pd.DataFrame) -> pd.DataFrame:
    # Filter cats with age < 3, sort by age desc, visits asc, reset index
    pass
`,
    setupCode: `import numpy as np\nimport pandas as pd`,
    solutionCode: `import pandas as pd

def solve(df: pd.DataFrame) -> pd.DataFrame:
    filtered = df[(df["animal"] == "cat") & (df["age"] < 3.0)]
    return filtered.sort_values(by=["age", "visits"], ascending=[False, True]).reset_index(drop=True)
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Comparisons with `NaN` in Pandas (`df['age'] < 3.0`) automatically evaluate to `False`.",
      "Pass lists to `sort_values(by=['age', 'visits'], ascending=[False, True])`.",
    ],
    editorialMd: `### Chained Boolean Filtering + Deterministic Reset
Combining boolean conditions with \`&\` excludes \`NaN\` rows automatically. Calling \`.reset_index(drop=True)\` guarantees a clean \`RangeIndex\` matching the test harness.`,
    testCases: [
      {
        id: "pd-006-c1",
        ordinal: 1,
        label: "Base Veterinary Records",
        isHidden: false,
        assertionType: "dataframe_equal",
        caseSetupCode: `df = pd.DataFrame({
    "animal": ["cat", "cat", "dog", "cat", "cat", "cat"],
    "age": [2.5, 0.5, 2.0, np.nan, 2.5, 5.0],
    "visits": [3, 2, 1, 1, 1, 2],
    "priority": ["yes", "no", "yes", "no", "yes", "no"],
})`,
        expectedCode: `__actual__ = __user_ns__["solve"](df.copy())
__expected__ = df[(df["animal"] == "cat") & (df["age"] < 3.0)].sort_values(["age", "visits"], ascending=[False, True]).reset_index(drop=True)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "6 rows with cats, dogs, ties on age=2.5, and NaN age",
        visibleExpectedSummary: "3 rows ordered by age desc (2.5, 2.5, 0.5) and visits asc (1, 3, 2)",
      },
      {
        id: "pd-006-c2",
        ordinal: 2,
        label: "No Matching Rows",
        isHidden: false,
        assertionType: "dataframe_equal",
        caseSetupCode: `df = pd.DataFrame({
    "animal": ["dog", "cat"],
    "age": [1.0, 4.0],
    "visits": [2, 1],
    "priority": ["yes", "no"],
})`,
        expectedCode: `__actual__ = __user_ns__["solve"](df.copy())
__expected__ = df[(df["animal"] == "cat") & (df["age"] < 3.0)].sort_values(["age", "visits"], ascending=[False, True]).reset_index(drop=True)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "No cats younger than 3",
        visibleExpectedSummary: "Empty DataFrame preserving schema",
      },
    ],
  },
  {
    id: "prob-pd-007",
    slug: "pandas-groupby-mean-imputation",
    ordinal: 7,
    title: "Group-Wise Mean Imputation for Missing Values",
    track: "pandas",
    difficulty: "medium",
    complexityScore: 3,
    tags: ["GroupBy", "Cleaning", "Transform"],
    sourceRepo: "guipsamora/pandas_exercises",
    sourceUrl: "https://github.com/guipsamora/pandas_exercises",
    license: "MIT",
    attributionText: "Adapted from Guilherme Samora's pandas_exercises (Grouping & Deleting)",
    descriptionMd: `Given a DataFrame \`df\` with columns \`department\` and \`salary\`, fill missing (\`NaN\`) values in \`salary\` with the **mean salary of that row's own \`department\`**.

### Requirements
- Return a copy of \`df\` with \`salary\` rounded to 2 decimal places (\`float64\`).
- Preserve row ordering and index.`,
    schemaPreview: {
      kind: "dataframe",
      entities: [
        {
          name: "df",
          shape: [5, 2],
          columns: [
            { name: "department", dtype: "object" },
            { name: "salary", dtype: "float64", nullable: true },
          ],
          sampleRows: [
            { department: "Eng", salary: 120000.0 },
            { department: "Eng", salary: null },
            { department: "Eng", salary: 140000.0 },
            { department: "Ops", salary: 80000.0 },
            { department: "Ops", salary: null },
          ],
        },
      ],
    },
    starterCode: `import pandas as pd

def solve(df: pd.DataFrame) -> pd.DataFrame:
    # Fill missing salary with department mean, rounded to 2 decimals
    pass
`,
    setupCode: `import numpy as np\nimport pandas as pd`,
    solutionCode: `import pandas as pd

def solve(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    group_means = out.groupby("department")["salary"].transform("mean")
    out["salary"] = out["salary"].fillna(group_means).round(2)
    return out
`,
    entryFunctionOrVar: "solve",
    hints: [
      "`groupby('department')['salary'].transform('mean')` returns a Series aligned to the original DataFrame index.",
      "Pass that aligned Series directly into `out['salary'].fillna(...)`.",
    ],
    editorialMd: `### Index-Aligned \`transform("mean")\`
Using \`.transform("mean")\` avoids expensive \`merge\` calls and preserves exact row ordering in $O(N)$ time.`,
    testCases: [
      {
        id: "pd-007-c1",
        ordinal: 1,
        label: "Two Departments with Missing Salaries",
        isHidden: false,
        assertionType: "dataframe_equal",
        caseSetupCode: `df = pd.DataFrame({"department": ["Eng", "Eng", "Eng", "Ops", "Ops"], "salary": [120000.0, np.nan, 140000.0, 80000.0, np.nan]})`,
        expectedCode: `__actual__ = __user_ns__["solve"](df.copy())
__expected__ = pd.DataFrame({"department": ["Eng", "Eng", "Eng", "Ops", "Ops"], "salary": [120000.0, 130000.0, 140000.0, 80000.0, 80000.0]})`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "Eng=[120k, NaN, 140k], Ops=[80k, NaN]",
        visibleExpectedSummary: "Eng=[120k, 130k, 140k], Ops=[80k, 80k]",
      },
      {
        id: "pd-007-c2",
        ordinal: 2,
        label: "Fractional Department Mean",
        isHidden: true,
        assertionType: "dataframe_equal",
        caseSetupCode: `df = pd.DataFrame({"department": ["ML", "ML", "ML", "ML"], "salary": [100.0, 100.0, 101.0, np.nan]})`,
        expectedCode: `__actual__ = __user_ns__["solve"](df.copy())
__expected__ = pd.DataFrame({"department": ["ML", "ML", "ML", "ML"], "salary": [100.0, 100.0, 101.0, 100.33]})`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-pd-008",
    slug: "pandas-center-rows-by-mean",
    ordinal: 8,
    title: "Subtract Row Mean from Every Matrix Entry",
    track: "pandas",
    difficulty: "easy",
    complexityScore: 2,
    tags: ["Broadcasting", "Reshaping"],
    sourceRepo: "ajcr/100-pandas-puzzles",
    sourceUrl: "https://github.com/ajcr/100-pandas-puzzles",
    license: "BSD-3-Clause",
    attributionText: "Adapted from Alex Riley's 100-pandas-puzzles (#24)",
    descriptionMd: `Given a numeric DataFrame \`df\`, subtract each row's arithmetic mean from every element in that row so every row sums to \`0.0\`. Return the centered DataFrame rounded to 4 decimal places.`,
    schemaPreview: {
      kind: "dataframe",
      entities: [
        {
          name: "df",
          shape: [3, 3],
          columns: [
            { name: "a", dtype: "float64" },
            { name: "b", dtype: "float64" },
            { name: "c", dtype: "float64" },
          ],
          sampleRows: [
            { a: 1.0, b: 2.0, c: 3.0 },
            { a: 10.0, b: 20.0, c: 30.0 },
            { a: 4.0, b: 4.0, c: 4.0 },
          ],
        },
      ],
    },
    starterCode: `import pandas as pd

def solve(df: pd.DataFrame) -> pd.DataFrame:
    # Subtract each row's mean across columns and round to 4 decimals
    pass
`,
    setupCode: `import numpy as np\nimport pandas as pd`,
    solutionCode: `import pandas as pd

def solve(df: pd.DataFrame) -> pd.DataFrame:
    return df.sub(df.mean(axis=1), axis=0).round(4)
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Compute row means with `df.mean(axis=1)`.",
      "Do not write `df - df.mean(axis=1)` (which aligns on columns!). Use `df.sub(df.mean(axis=1), axis=0)`.",
    ],
    editorialMd: `### Axis Alignment Pitfall in Pandas
Binary \`-\` broadcasts a \`Series\` along \`axis=1\` (matching column names). To broadcast a per-row \`Series\` down the index, always call \`df.sub(row_means, axis=0)\`.`,
    testCases: [
      {
        id: "pd-008-c1",
        ordinal: 1,
        label: "3x3 Numeric Matrix",
        isHidden: false,
        assertionType: "dataframe_equal",
        caseSetupCode: `df = pd.DataFrame({"a": [1.0, 10.0, 4.0], "b": [2.0, 20.0, 4.0], "c": [3.0, 30.0, 4.0]})`,
        expectedCode: `__actual__ = __user_ns__["solve"](df.copy())
__expected__ = pd.DataFrame({"a": [-1.0, -10.0, 0.0], "b": [0.0, 0.0, 0.0], "c": [1.0, 10.0, 0.0]})`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "3x3 matrix with row means 2.0, 20.0, 4.0",
        visibleExpectedSummary: "[[-1, 0, 1], [-10, 0, 10], [0, 0, 0]]",
      },
      {
        id: "pd-008-c2",
        ordinal: 2,
        label: "Non-Default Index Labels",
        isHidden: true,
        assertionType: "dataframe_equal",
        caseSetupCode: `df = pd.DataFrame({"x": [2.0, 5.0], "y": [6.0, 9.0]}, index=["r1", "r2"])`,
        expectedCode: `__actual__ = __user_ns__["solve"](df.copy())
__expected__ = pd.DataFrame({"x": [-2.0, -2.0], "y": [2.0, 2.0]}, index=["r1", "r2"])`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-pd-009",
    slug: "pandas-rolling-regional-revenue",
    ordinal: 9,
    title: "Rolling 3-Order Net Revenue by Region",
    track: "pandas",
    difficulty: "medium",
    complexityScore: 5,
    tags: ["GroupBy", "Time Series", "Rolling Window"],
    sourceRepo: "guipsamora/pandas_exercises",
    sourceUrl: "https://github.com/guipsamora/pandas_exercises",
    license: "MIT",
    attributionText: "Adapted from Guilherme Samora's pandas_exercises (Time Series & Grouping)",
    descriptionMd: `Given an \`orders\` DataFrame with columns \`order_id\`, \`region\`, \`order_date\`, \`units\`, and \`unit_price\`:

1. Sort rows by \`region\` ascending, then \`order_date\` ascending, then \`order_id\` ascending.
2. Compute \`net_rev = units * unit_price\`.
3. Within each \`region\`, compute \`rolling_net_rev\` as the trailing **3-order rolling mean** of \`net_rev\` (\`min_periods=1\`), rounded to 2 decimal places.
4. Return a DataFrame with columns \`["order_id", "region", "rolling_net_rev"]\` and a reset \`RangeIndex\`.`,
    schemaPreview: {
      kind: "dataframe",
      entities: [
        {
          name: "orders",
          shape: [6, 5],
          columns: [
            { name: "order_id", dtype: "int64" },
            { name: "region", dtype: "object" },
            { name: "order_date", dtype: "object" },
            { name: "units", dtype: "int64" },
            { name: "unit_price", dtype: "float64" },
          ],
          sampleRows: [
            { order_id: 101, region: "EU", order_date: "2026-01-02", units: 2, unit_price: 300.0 },
            { order_id: 102, region: "EU", order_date: "2026-01-05", units: 3, unit_price: 120.0 },
            { order_id: 103, region: "EU", order_date: "2026-01-09", units: 4, unit_price: 310.0 },
          ],
        },
      ],
    },
    starterCode: `import pandas as pd

def solve(orders: pd.DataFrame) -> pd.DataFrame:
    # Sort by region, order_date, order_id and compute 3-order rolling mean of net_rev
    pass
`,
    setupCode: `import numpy as np\nimport pandas as pd`,
    solutionCode: `import pandas as pd

def solve(orders: pd.DataFrame) -> pd.DataFrame:
    df = orders.sort_values(["region", "order_date", "order_id"]).copy()
    df["net_rev"] = df["units"] * df["unit_price"]
    df["rolling_net_rev"] = (
        df.groupby("region")["net_rev"]
        .transform(lambda s: s.rolling(3, min_periods=1).mean())
        .round(2)
    )
    return df[["order_id", "region", "rolling_net_rev"]].reset_index(drop=True)
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Always sort by `['region', 'order_date', 'order_id']` before computing rolling windows.",
      "Use `groupby('region')['net_rev'].transform(lambda s: s.rolling(3, min_periods=1).mean())`.",
    ],
    editorialMd: `### Partitioned Rolling Aggregations
Calling \`.transform(lambda s: s.rolling(3, min_periods=1).mean())\` after sorting ensures rolling windows never cross region boundaries while keeping the result index aligned with \`df\`.`,
    testCases: [
      {
        id: "pd-009-c1",
        ordinal: 1,
        label: "Two Regions Unsorted Input",
        isHidden: false,
        assertionType: "dataframe_equal",
        caseSetupCode: `orders = pd.DataFrame({
    "order_id": [103, 101, 102, 202, 201],
    "region": ["EU", "EU", "EU", "US", "US"],
    "order_date": ["2026-01-09", "2026-01-02", "2026-01-05", "2026-01-08", "2026-01-03"],
    "units": [4, 2, 3, 5, 1],
    "unit_price": [310.0, 300.0, 120.0, 100.0, 400.0],
})`,
        expectedCode: `__actual__ = __user_ns__["solve"](orders.copy())
df = orders.sort_values(["region", "order_date", "order_id"]).copy()
df["net_rev"] = df["units"] * df["unit_price"]
df["rolling_net_rev"] = df.groupby("region")["net_rev"].transform(lambda s: s.rolling(3, min_periods=1).mean()).round(2)
__expected__ = df[["order_id", "region", "rolling_net_rev"]].reset_index(drop=True)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "5 unsorted orders across EU and US",
        visibleExpectedSummary: "EU rolling [600.0, 480.0, 733.33], US rolling [400.0, 450.0]",
      },
      {
        id: "pd-009-c2",
        ordinal: 2,
        label: "Window Slides Past 3 Orders",
        isHidden: true,
        assertionType: "dataframe_equal",
        caseSetupCode: `orders = pd.DataFrame({
    "order_id": [1, 2, 3, 4],
    "region": ["APAC", "APAC", "APAC", "APAC"],
    "order_date": ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04"],
    "units": [1, 1, 1, 1],
    "unit_price": [100.0, 200.0, 300.0, 600.0],
})`,
        expectedCode: `__actual__ = __user_ns__["solve"](orders.copy())
__expected__ = pd.DataFrame({"order_id": [1, 2, 3, 4], "region": ["APAC"]*4, "rolling_net_rev": [100.0, 150.0, 200.0, 366.67]})`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-pd-010",
    slug: "pandas-top-n-revenue-pivot",
    ordinal: 10,
    title: "Pivot Category Revenue & Compute Share of Total",
    track: "pandas",
    difficulty: "hard",
    complexityScore: 6,
    tags: ["Reshaping", "Pivot", "GroupBy"],
    sourceRepo: "ajcr/100-pandas-puzzles",
    sourceUrl: "https://github.com/ajcr/100-pandas-puzzles",
    license: "BSD-3-Clause",
    attributionText: "Adapted from Alex Riley's 100-pandas-puzzles (Reshaping & Aggregation)",
    descriptionMd: `Given a sales DataFrame \`sales\` with columns \`region\`, \`category\`, and \`revenue\`:

1. Pivot \`sales\` so rows are \`region\` (sorted ascending) and columns are unique \`category\` values (sorted ascending), aggregating \`revenue\` by sum with \`fill_value=0.0\`.
2. Add a final column \`total_revenue\` equal to the row sum across all categories.
3. Return the DataFrame with \`region\` as a regular column (via \`reset_index()\`) and all numeric columns as \`float64\` rounded to 2 decimals.`,
    schemaPreview: {
      kind: "dataframe",
      entities: [
        {
          name: "sales",
          shape: [5, 3],
          columns: [
            { name: "region", dtype: "object" },
            { name: "category", dtype: "object" },
            { name: "revenue", dtype: "float64" },
          ],
          sampleRows: [
            { region: "EU", category: "Cloud", revenue: 500.0 },
            { region: "EU", category: "Hardware", revenue: 300.0 },
            { region: "US", category: "Cloud", revenue: 700.0 },
          ],
        },
      ],
    },
    starterCode: `import pandas as pd

def solve(sales: pd.DataFrame) -> pd.DataFrame:
    # Pivot region x category sum with fill_value=0.0, add total_revenue, reset_index
    pass
`,
    setupCode: `import numpy as np\nimport pandas as pd`,
    solutionCode: `import pandas as pd

def solve(sales: pd.DataFrame) -> pd.DataFrame:
    piv = (
        sales.pivot_table(
            index="region",
            columns="category",
            values="revenue",
            aggfunc="sum",
            fill_value=0.0,
        )
        .astype(float)
    )
    piv.columns.name = None
    piv["total_revenue"] = piv.sum(axis=1)
    return piv.round(2).reset_index()
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Use `pivot_table(..., aggfunc='sum', fill_value=0.0)`.",
      "Clear `piv.columns.name = None` before calling `reset_index()` so columns are clean flat strings.",
    ],
    editorialMd: `### Clean Wide-Format Pivot Tables
\`pivot_table\` sorts both index and column labels deterministically. Clearing \`columns.name\` and computing \`total_revenue = piv.sum(axis=1)\` before \`reset_index()\` produces a flat analytical table.`,
    testCases: [
      {
        id: "pd-010-c1",
        ordinal: 1,
        label: "Missing Category Combination",
        isHidden: false,
        assertionType: "dataframe_equal",
        caseSetupCode: `sales = pd.DataFrame({
    "region": ["US", "EU", "EU", "US"],
    "category": ["Cloud", "Hardware", "Cloud", "Cloud"],
    "revenue": [400.0, 300.0, 500.0, 250.0],
})`,
        expectedCode: `__actual__ = __user_ns__["solve"](sales.copy())
__expected__ = pd.DataFrame({
    "region": ["EU", "US"],
    "Cloud": [500.0, 650.0],
    "Hardware": [300.0, 0.0],
    "total_revenue": [800.0, 650.0],
})`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "EU has Cloud+Hardware; US has only Cloud (2 entries)",
        visibleExpectedSummary: "2x4 table with Hardware=0.0 for US and total_revenue column",
      },
      {
        id: "pd-010-c2",
        ordinal: 2,
        label: "Three Regions & Three Categories",
        isHidden: true,
        assertionType: "dataframe_equal",
        caseSetupCode: `sales = pd.DataFrame({
    "region": ["APAC", "EU", "US"],
    "category": ["AI", "Cloud", "Data"],
    "revenue": [120.5, 210.25, 99.75],
})`,
        expectedCode: `__actual__ = __user_ns__["solve"](sales.copy())
__expected__ = pd.DataFrame({
    "region": ["APAC", "EU", "US"],
    "AI": [120.5, 0.0, 0.0],
    "Cloud": [0.0, 210.25, 0.0],
    "Data": [0.0, 0.0, 99.75],
    "total_revenue": [120.5, 210.25, 99.75],
})`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },

  // =========================================================================
  // TRACK 3: SQL (DuckDB-Wasm — Adapted from pgexercises CC-BY-SA & Open SQL Sets)
  // =========================================================================
  {
    id: "prob-sql-011",
    slug: "sql-high-value-customers",
    ordinal: 11,
    title: "Customers Exceeding Total Spend Threshold",
    track: "sql",
    difficulty: "easy",
    complexityScore: 2,
    tags: ["GroupBy", "Having", "Aggregation"],
    sourceRepo: "pgexercises/pgexercises",
    sourceUrl: "https://pgexercises.com/",
    license: "CC-BY-SA-3.0",
    attributionText: "Adapted from PostgreSQL Exercises (Aggregates — HAVING)",
    descriptionMd: `Given an \`orders\` table (\`order_id\`, \`customer_id\`, \`amount\`, \`status\`), write a SQL query to return all \`customer_id\` values whose total **completed** (\`status = 'completed'\`) spend is strictly greater than \`500.0\`.

### Output Columns
- \`customer_id\`
- \`total_spend\` (rounded to 2 decimal places)

Order results by \`total_spend\` descending, then \`customer_id\` ascending.`,
    schemaPreview: {
      kind: "sql_tables",
      entities: [
        {
          name: "orders",
          columns: [
            { name: "order_id", dtype: "INTEGER" },
            { name: "customer_id", dtype: "VARCHAR" },
            { name: "amount", dtype: "DOUBLE" },
            { name: "status", dtype: "VARCHAR" },
          ],
          sampleRows: [
            { order_id: 1, customer_id: "C01", amount: 320.0, status: "completed" },
            { order_id: 2, customer_id: "C01", amount: 250.0, status: "completed" },
            { order_id: 3, customer_id: "C02", amount: 600.0, status: "cancelled" },
            { order_id: 4, customer_id: "C03", amount: 510.0, status: "completed" },
          ],
        },
      ],
    },
    starterCode: `-- Return customer_id and total_spend (> 500) for completed orders
SELECT
  customer_id,
  ROUND(SUM(amount), 2) AS total_spend
FROM orders
-- Filter completed orders and aggregate
`,
    setupCode: `CREATE TABLE orders (order_id INT, customer_id VARCHAR, amount DOUBLE, status VARCHAR);`,
    solutionCode: `SELECT
  customer_id,
  ROUND(SUM(amount), 2) AS total_spend
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING SUM(amount) > 500.0
ORDER BY total_spend DESC, customer_id ASC;`,
    entryFunctionOrVar: null,
    hints: [
      "Filter `WHERE status = 'completed'` before grouping so cancelled orders are excluded.",
      "Use `HAVING SUM(amount) > 500.0` to filter aggregated groups.",
    ],
    editorialMd: `### Filtering Before vs After Aggregation
\`WHERE\` prunes non-completed rows before grouping, while \`HAVING\` filters the resulting customer totals.`,
    testCases: [
      {
        id: "sql-011-c1",
        ordinal: 1,
        label: "Mixed Completed & Cancelled Orders",
        isHidden: false,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO orders VALUES
  (1, 'C01', 320.0, 'completed'),
  (2, 'C01', 250.0, 'completed'),
  (3, 'C02', 600.0, 'cancelled'),
  (4, 'C03', 510.0, 'completed'),
  (5, 'C04', 500.0, 'completed');`,
        expectedCode: `SELECT customer_id, ROUND(SUM(amount), 2) AS total_spend
FROM orders WHERE status = 'completed'
GROUP BY customer_id HAVING SUM(amount) > 500.0
ORDER BY total_spend DESC, customer_id ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "C01=570 completed, C02=600 cancelled, C03=510 completed, C04=500 exact",
        visibleExpectedSummary: "C01 (570.0), C03 (510.0)",
      },
      {
        id: "sql-011-c2",
        ordinal: 2,
        label: "Tie-Breaker Ordering",
        isHidden: true,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO orders VALUES
  (1, 'C09', 600.0, 'completed'),
  (2, 'C02', 600.0, 'completed');`,
        expectedCode: `SELECT customer_id, ROUND(SUM(amount), 2) AS total_spend
FROM orders WHERE status = 'completed'
GROUP BY customer_id HAVING SUM(amount) > 500.0
ORDER BY total_spend DESC, customer_id ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-sql-012",
    slug: "sql-left-join-zero-bookings",
    ordinal: 12,
    title: "Facilities with Zero Bookings (Anti-Join)",
    track: "sql",
    difficulty: "easy",
    complexityScore: 2,
    tags: ["Joins", "Null Handling"],
    sourceRepo: "pgexercises/pgexercises",
    sourceUrl: "https://pgexercises.com/",
    license: "CC-BY-SA-3.0",
    attributionText: "Adapted from PostgreSQL Exercises (Joins & Subqueries)",
    descriptionMd: `Given \`facilities (facid, name)\` and \`bookings (bookid, facid, slots)\`, return the \`facid\` and \`name\` of every facility that has **never been booked**, ordered by \`facid\` ascending.`,
    schemaPreview: {
      kind: "sql_tables",
      entities: [
        {
          name: "facilities",
          columns: [
            { name: "facid", dtype: "INTEGER" },
            { name: "name", dtype: "VARCHAR" },
          ],
          sampleRows: [
            { facid: 1, name: "Tennis Court 1" },
            { facid: 2, name: "Squash Court" },
            { facid: 3, name: "Pool" },
          ],
        },
        {
          name: "bookings",
          columns: [
            { name: "bookid", dtype: "INTEGER" },
            { name: "facid", dtype: "INTEGER" },
            { name: "slots", dtype: "INTEGER" },
          ],
          sampleRows: [{ bookid: 10, facid: 1, slots: 2 }],
        },
      ],
    },
    starterCode: `-- Return facid and name for facilities with zero bookings
SELECT f.facid, f.name
FROM facilities f
`,
    setupCode: `CREATE TABLE facilities (facid INT, name VARCHAR);
CREATE TABLE bookings (bookid INT, facid INT, slots INT);`,
    solutionCode: `SELECT f.facid, f.name
FROM facilities f
LEFT JOIN bookings b ON b.facid = f.facid
WHERE b.bookid IS NULL
ORDER BY f.facid ASC;`,
    entryFunctionOrVar: null,
    hints: [
      "Use a `LEFT JOIN bookings b ON b.facid = f.facid` and keep rows where `b.bookid IS NULL`.",
    ],
    editorialMd: `### LEFT ANTI-JOIN Pattern
A \`LEFT JOIN ... WHERE right_key IS NULL\` (or \`NOT EXISTS\`) safely avoids \`NOT IN\` null-trap bugs.`,
    testCases: [
      {
        id: "sql-012-c1",
        ordinal: 1,
        label: "Two Unbooked Facilities",
        isHidden: false,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO facilities VALUES (1, 'Tennis Court 1'), (2, 'Squash Court'), (3, 'Pool');
INSERT INTO bookings VALUES (10, 1, 2), (11, 1, 4);`,
        expectedCode: `SELECT f.facid, f.name FROM facilities f LEFT JOIN bookings b ON b.facid = f.facid WHERE b.bookid IS NULL ORDER BY f.facid ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "3 facilities; only facid=1 has bookings",
        visibleExpectedSummary: "(2, Squash Court), (3, Pool)",
      },
      {
        id: "sql-012-c2",
        ordinal: 2,
        label: "All Facilities Booked",
        isHidden: true,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO facilities VALUES (1, 'Court A');
INSERT INTO bookings VALUES (1, 1, 1);`,
        expectedCode: `SELECT f.facid, f.name FROM facilities f LEFT JOIN bookings b ON b.facid = f.facid WHERE b.bookid IS NULL ORDER BY f.facid ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-sql-013",
    slug: "sql-department-top-two-salaries",
    ordinal: 13,
    title: "Top 2 Distinct Salaries per Department",
    track: "sql",
    difficulty: "medium",
    complexityScore: 4,
    tags: ["Window Functions", "CTEs", "Ranking"],
    sourceRepo: "pgexercises/pgexercises",
    sourceUrl: "https://pgexercises.com/",
    license: "CC-BY-SA-3.0",
    attributionText: "Adapted from Open Analytical SQL Window Function Exercises",
    descriptionMd: `Given \`employees (emp_id, name, department, salary)\`, return all employees whose salary ranks among the **top 2 distinct salaries** within their \`department\`.

### Output Columns
- \`department\`, \`name\`, \`salary\`

Order by \`department\` ascending, \`salary\` descending, and \`name\` ascending.`,
    schemaPreview: {
      kind: "sql_tables",
      entities: [
        {
          name: "employees",
          columns: [
            { name: "emp_id", dtype: "INTEGER" },
            { name: "name", dtype: "VARCHAR" },
            { name: "department", dtype: "VARCHAR" },
            { name: "salary", dtype: "INTEGER" },
          ],
          sampleRows: [
            { emp_id: 1, name: "Ava", department: "Data", salary: 150000 },
            { emp_id: 2, name: "Ben", department: "Data", salary: 150000 },
            { emp_id: 3, name: "Cara", department: "Data", salary: 135000 },
            { emp_id: 4, name: "Dan", department: "Data", salary: 110000 },
          ],
        },
      ],
    },
    starterCode: `-- Return employees in the top 2 distinct salaries per department
WITH ranked AS (
  SELECT
    department,
    name,
    salary
  FROM employees
)
SELECT department, name, salary
FROM ranked;
`,
    setupCode: `CREATE TABLE employees (emp_id INT, name VARCHAR, department VARCHAR, salary INT);`,
    solutionCode: `WITH ranked AS (
  SELECT
    department,
    name,
    salary,
    DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS drk
  FROM employees
)
SELECT department, name, salary
FROM ranked
WHERE drk <= 2
ORDER BY department ASC, salary DESC, name ASC;`,
    entryFunctionOrVar: null,
    hints: [
      "Use `DENSE_RANK()` rather than `RANK()` or `ROW_NUMBER()` so ties for 1st place do not skip 2nd place.",
    ],
    editorialMd: `### \`DENSE_RANK()\` vs \`RANK()\`
When two employees tie for the top salary, \`RANK()\` assigns ranks \`1, 1, 3\` (skipping \`2\`), whereas \`DENSE_RANK()\` assigns \`1, 1, 2\`, capturing all employees in the top 2 distinct salary tiers.`,
    testCases: [
      {
        id: "sql-013-c1",
        ordinal: 1,
        label: "Ties at First Salary Tier",
        isHidden: false,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO employees VALUES
  (1, 'Ava', 'Data', 150000),
  (2, 'Ben', 'Data', 150000),
  (3, 'Cara', 'Data', 135000),
  (4, 'Dan', 'Data', 110000),
  (5, 'Eli', 'Infra', 140000);`,
        expectedCode: `WITH ranked AS (
  SELECT department, name, salary,
         DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS drk
  FROM employees
)
SELECT department, name, salary FROM ranked WHERE drk <= 2 ORDER BY department ASC, salary DESC, name ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "Data has tie at 150k, 135k, 110k; Infra has 140k",
        visibleExpectedSummary: "Ava, Ben, Cara (Data) and Eli (Infra)",
      },
      {
        id: "sql-013-c2",
        ordinal: 2,
        label: "Ties at Second Salary Tier",
        isHidden: true,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO employees VALUES
  (1, 'Zoe', 'ML', 200000),
  (2, 'Mia', 'ML', 180000),
  (3, 'Leo', 'ML', 180000),
  (4, 'Sam', 'ML', 160000);`,
        expectedCode: `WITH ranked AS (
  SELECT department, name, salary,
         DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS drk
  FROM employees
)
SELECT department, name, salary FROM ranked WHERE drk <= 2 ORDER BY department ASC, salary DESC, name ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-sql-014",
    slug: "sql-running-total-revenue",
    ordinal: 14,
    title: "Daily Revenue & Cumulative Running Total",
    track: "sql",
    difficulty: "medium",
    complexityScore: 4,
    tags: ["Window Functions", "Time Series", "Aggregation"],
    sourceRepo: "pgexercises/pgexercises",
    sourceUrl: "https://pgexercises.com/",
    license: "CC-BY-SA-3.0",
    attributionText: "Adapted from PostgreSQL Exercises (Window Aggregates)",
    descriptionMd: `Given \`payments (payment_id, pay_date, amount)\`, aggregate total daily revenue per \`pay_date\` and compute the cumulative \`running_total\` across dates ordered chronologically.

### Output Columns
- \`pay_date\` (as \`YYYY-MM-DD\` string via \`STRFTIME(pay_date, '%Y-%m-%d')\`)
- \`daily_revenue\` (rounded to 2 decimals)
- \`running_total\` (rounded to 2 decimals)`,
    schemaPreview: {
      kind: "sql_tables",
      entities: [
        {
          name: "payments",
          columns: [
            { name: "payment_id", dtype: "INTEGER" },
            { name: "pay_date", dtype: "DATE" },
            { name: "amount", dtype: "DOUBLE" },
          ],
          sampleRows: [
            { payment_id: 1, pay_date: "2026-01-01", amount: 120.0 },
            { payment_id: 2, pay_date: "2026-01-01", amount: 80.0 },
            { payment_id: 3, pay_date: "2026-01-02", amount: 150.0 },
          ],
        },
      ],
    },
    starterCode: `-- Aggregate daily revenue and cumulative running_total ordered by pay_date
WITH daily AS (
  SELECT
    pay_date,
    SUM(amount) AS daily_revenue
  FROM payments
  GROUP BY pay_date
)
SELECT
  STRFTIME(pay_date, '%Y-%m-%d') AS pay_date,
  ROUND(daily_revenue, 2) AS daily_revenue
FROM daily
ORDER BY pay_date ASC;
`,
    setupCode: `CREATE TABLE payments (payment_id INT, pay_date DATE, amount DOUBLE);`,
    solutionCode: `WITH daily AS (
  SELECT
    pay_date,
    SUM(amount) AS daily_revenue
  FROM payments
  GROUP BY pay_date
)
SELECT
  STRFTIME(pay_date, '%Y-%m-%d') AS pay_date,
  ROUND(daily_revenue, 2) AS daily_revenue,
  ROUND(SUM(daily_revenue) OVER (ORDER BY pay_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2) AS running_total
FROM daily
ORDER BY pay_date ASC;`,
    entryFunctionOrVar: null,
    hints: [
      "First group by `pay_date` in a CTE, then apply `SUM(daily_revenue) OVER (ORDER BY pay_date)`.",
    ],
    editorialMd: `### Two-Stage Daily Aggregation + Window Frame
Aggregating to one row per day in a CTE before computing the cumulative sum prevents duplicate dates from producing stepped duplicate rows.`,
    testCases: [
      {
        id: "sql-014-c1",
        ordinal: 1,
        label: "Multiple Payments Per Day",
        isHidden: false,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO payments VALUES
  (1, DATE '2026-01-01', 120.0),
  (2, DATE '2026-01-01', 80.0),
  (3, DATE '2026-01-02', 150.0),
  (4, DATE '2026-01-04', 50.0);`,
        expectedCode: `WITH daily AS (SELECT pay_date, SUM(amount) AS daily_revenue FROM payments GROUP BY pay_date)
SELECT STRFTIME(pay_date, '%Y-%m-%d') AS pay_date, ROUND(daily_revenue, 2) AS daily_revenue,
       ROUND(SUM(daily_revenue) OVER (ORDER BY pay_date), 2) AS running_total
FROM daily ORDER BY pay_date ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "4 payments across 3 dates",
        visibleExpectedSummary: "2026-01-01: 200/200, 2026-01-02: 150/350, 2026-01-04: 50/400",
      },
      {
        id: "sql-014-c2",
        ordinal: 2,
        label: "Single Day",
        isHidden: true,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO payments VALUES (1, DATE '2026-02-10', 99.5);`,
        expectedCode: `WITH daily AS (SELECT pay_date, SUM(amount) AS daily_revenue FROM payments GROUP BY pay_date)
SELECT STRFTIME(pay_date, '%Y-%m-%d') AS pay_date, ROUND(daily_revenue, 2) AS daily_revenue,
       ROUND(SUM(daily_revenue) OVER (ORDER BY pay_date), 2) AS running_total
FROM daily ORDER BY pay_date ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-sql-015",
    slug: "sql-monthly-retention-cohort",
    ordinal: 15,
    title: "Monthly Customer Retention Rate",
    track: "sql",
    difficulty: "hard",
    complexityScore: 7,
    tags: ["CTEs", "Joins", "Cohort Analytics", "DateTime"],
    sourceRepo: "pgexercises/pgexercises",
    sourceUrl: "https://pgexercises.com/",
    license: "CC-BY-SA-3.0",
    attributionText: "Adapted from Open Analytical SQL Cohort Retention Exercises",
    descriptionMd: `Given \`transactions (tx_id, customer_id, tx_date)\`, define each customer's \`cohort_month\` as the month of their **first ever** transaction.

For each \`cohort_month\`, compute:
- \`cohort_month\` formatted as \`YYYY-MM\`
- \`cohort_size\`: number of distinct customers whose first transaction occurred in that month
- \`retention_rate\`: fraction of those customers who made at least one transaction in the **immediately following calendar month** (\`cohort_month + INTERVAL 1 MONTH\`), rounded to 4 decimal places.

Order by \`cohort_month\` ascending.`,
    schemaPreview: {
      kind: "sql_tables",
      entities: [
        {
          name: "transactions",
          columns: [
            { name: "tx_id", dtype: "INTEGER" },
            { name: "customer_id", dtype: "VARCHAR" },
            { name: "tx_date", dtype: "DATE" },
          ],
          sampleRows: [
            { tx_id: 1, customer_id: "U1", tx_date: "2026-01-05" },
            { tx_id: 2, customer_id: "U1", tx_date: "2026-02-11" },
            { tx_id: 3, customer_id: "U2", tx_date: "2026-01-19" },
          ],
        },
      ],
    },
    starterCode: `-- Compute cohort_month (YYYY-MM), cohort_size, and next-month retention_rate
WITH first_seen AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(tx_date)) AS cohort_month
  FROM transactions
  GROUP BY customer_id
)
SELECT
  STRFTIME(cohort_month, '%Y-%m') AS cohort_month,
  COUNT(*) AS cohort_size
FROM first_seen
GROUP BY 1
ORDER BY 1;
`,
    setupCode: `CREATE TABLE transactions (tx_id INT, customer_id VARCHAR, tx_date DATE);`,
    solutionCode: `WITH first_seen AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(tx_date)) AS cohort_month
  FROM transactions
  GROUP BY customer_id
),
next_month_active AS (
  SELECT DISTINCT f.customer_id, f.cohort_month
  FROM first_seen f
  JOIN transactions t
    ON t.customer_id = f.customer_id
   AND DATE_TRUNC('month', t.tx_date) = f.cohort_month + INTERVAL 1 MONTH
)
SELECT
  STRFTIME(f.cohort_month, '%Y-%m') AS cohort_month,
  COUNT(f.customer_id) AS cohort_size,
  ROUND(COUNT(n.customer_id) * 1.0 / COUNT(f.customer_id), 4) AS retention_rate
FROM first_seen f
LEFT JOIN next_month_active n
  ON n.customer_id = f.customer_id AND n.cohort_month = f.cohort_month
GROUP BY f.cohort_month
ORDER BY cohort_month ASC;`,
    entryFunctionOrVar: null,
    hints: [
      "Multiply the numerator by `1.0` to avoid integer division truncation.",
      "Deduplicate repeat transactions in the following month using `SELECT DISTINCT` before joining.",
    ],
    editorialMd: `### Deduplicated Cohort Self-Join
Separating \`first_seen\` and \`next_month_active\` ensures a customer who transacts 5 times in month +1 is counted only once in the retention numerator.`,
    testCases: [
      {
        id: "sql-015-c1",
        ordinal: 1,
        label: "Two Cohorts With Multiple Repeat Events",
        isHidden: false,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO transactions VALUES
  (1, 'U1', DATE '2026-01-05'),
  (2, 'U1', DATE '2026-02-02'),
  (3, 'U1', DATE '2026-02-18'),
  (4, 'U2', DATE '2026-01-12'),
  (5, 'U3', DATE '2026-01-25'),
  (6, 'U3', DATE '2026-02-10'),
  (7, 'U4', DATE '2026-01-28'),
  (8, 'U4', DATE '2026-03-01'),
  (9, 'U5', DATE '2026-02-04'),
  (10, 'U5', DATE '2026-03-09');`,
        expectedCode: `WITH first_seen AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(tx_date)) AS cohort_month FROM transactions GROUP BY customer_id
),
next_month_active AS (
  SELECT DISTINCT f.customer_id, f.cohort_month FROM first_seen f
  JOIN transactions t ON t.customer_id = f.customer_id AND DATE_TRUNC('month', t.tx_date) = f.cohort_month + INTERVAL 1 MONTH
)
SELECT STRFTIME(f.cohort_month, '%Y-%m') AS cohort_month,
       COUNT(f.customer_id) AS cohort_size,
       ROUND(COUNT(n.customer_id) * 1.0 / COUNT(f.customer_id), 4) AS retention_rate
FROM first_seen f LEFT JOIN next_month_active n ON n.customer_id = f.customer_id AND n.cohort_month = f.cohort_month
GROUP BY f.cohort_month ORDER BY cohort_month ASC;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "Jan cohort has 4 users (U1, U3 retained in Feb; U4 skipped to Mar); Feb cohort has 1 user (U5 retained)",
        visibleExpectedSummary: "2026-01: size 4, rate 0.5; 2026-02: size 1, rate 1.0",
      },
      {
        id: "sql-015-c2",
        ordinal: 2,
        label: "Zero Retention Month",
        isHidden: true,
        assertionType: "sql_result_set",
        caseSetupCode: `INSERT INTO transactions VALUES (1, 'A1', DATE '2026-05-10'), (2, 'A2', DATE '2026-05-15');`,
        expectedCode: `SELECT '2026-05' AS cohort_month, 2 AS cohort_size, 0.0 AS retention_rate;`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },

  // =========================================================================
  // TRACK 4: SCIKIT-LEARN (Adapted from scikit-learn/scikit-learn — BSD-3-Clause)
  // =========================================================================
  {
    id: "prob-sk-016",
    slug: "sklearn-standard-scaler-fit-transform",
    ordinal: 16,
    title: "Leakage-Free Train/Test Feature Standardization",
    track: "scikit-learn",
    difficulty: "easy",
    complexityScore: 2,
    tags: ["Preprocessing", "Scaling", "Leakage Prevention"],
    sourceRepo: "scikit-learn/scikit-learn",
    sourceUrl: "https://github.com/scikit-learn/scikit-learn",
    license: "BSD-3-Clause",
    attributionText: "Adapted from official scikit-learn Preprocessing User Guide",
    descriptionMd: `Given \`X_train\` and \`X_test\` 2D NumPy arrays, fit a \`StandardScaler\` **strictly on \`X_train\`** and return the transformed \`X_test_scaled\` array.

### Why This Matters
Fitting a scaler on \`X_test\` (or on the concatenated dataset) leaks test distribution statistics into training. Return only \`X_test_scaled\` computed using training mean $\\mu_{\\text{train}}$ and standard deviation $\\sigma_{\\text{train}}$.`,
    schemaPreview: {
      kind: "sklearn_dataset",
      entities: [
        { name: "X_train", shape: [6, 2], summary: "Training feature matrix." },
        { name: "X_test", shape: [2, 2], summary: "Held-out evaluation matrix." },
      ],
    },
    starterCode: `import numpy as np
from sklearn.preprocessing import StandardScaler

def solve(X_train: np.ndarray, X_test: np.ndarray) -> np.ndarray:
    # Fit StandardScaler ONLY on X_train, then transform X_test
    pass
`,
    setupCode: `import numpy as np\nfrom sklearn.preprocessing import StandardScaler`,
    solutionCode: `import numpy as np
from sklearn.preprocessing import StandardScaler

def solve(X_train: np.ndarray, X_test: np.ndarray) -> np.ndarray:
    scaler = StandardScaler()
    scaler.fit(X_train)
    return scaler.transform(X_test)
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Call `scaler.fit(X_train)` and then `scaler.transform(X_test)` — never `fit_transform(X_test)`.",
    ],
    editorialMd: `### Preventing Preprocessing Leakage
\`StandardScaler.fit(X_train)\` stores \`mean_\` and \`scale_\` from training data alone, ensuring out-of-sample test features are standardized identically to production inference.`,
    testCases: [
      {
        id: "sk-016-c1",
        ordinal: 1,
        label: "Shifted Test Distribution",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `X_train = np.array([[0.0, 10.0], [2.0, 20.0], [4.0, 30.0]]); X_test = np.array([[6.0, 40.0], [2.0, 20.0]])`,
        expectedCode: `__actual__ = __user_ns__["solve"](X_train, X_test)
__expected__ = StandardScaler().fit(X_train).transform(X_test)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "X_train cols centered at [2, 20]; X_test shifted to [6, 40]",
        visibleExpectedSummary: "[[2.4495, 2.4495], [0.0, 0.0]]",
      },
      {
        id: "sk-016-c2",
        ordinal: 2,
        label: "Single Test Sample",
        isHidden: true,
        assertionType: "ndarray_allclose",
        caseSetupCode: `X_train = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]]); X_test = np.array([[3.0, 4.0]])`,
        expectedCode: `__actual__ = __user_ns__["solve"](X_train, X_test)
__expected__ = StandardScaler().fit(X_train).transform(X_test)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-sk-017",
    slug: "sklearn-precision-recall-f1-threshold",
    ordinal: 17,
    title: "Thresholded Binary Classification Metrics",
    track: "scikit-learn",
    difficulty: "easy",
    complexityScore: 2,
    tags: ["Metrics", "Classification"],
    sourceRepo: "scikit-learn/scikit-learn",
    sourceUrl: "https://github.com/scikit-learn/scikit-learn",
    license: "BSD-3-Clause",
    attributionText: "Adapted from official scikit-learn Model Evaluation Guide",
    descriptionMd: `Given ground-truth binary labels \`y_true\`, predicted positive probabilities \`y_proba\`, and a decision threshold \`threshold\`, classify predictions as \`1\` when $p \\ge \\text{threshold}$ else \`0\`.

Return a 1-row Pandas DataFrame with columns \`["precision", "recall", "f1"]\`, each rounded to 4 decimals (\`zero_division=0\`).`,
    schemaPreview: {
      kind: "sklearn_dataset",
      entities: [
        { name: "y_true", shape: [6], summary: "Binary ground truth array {0, 1}." },
        { name: "y_proba", shape: [6], summary: "Predicted probabilities in [0.0, 1.0]." },
      ],
    },
    starterCode: `import numpy as np
import pandas as pd
from sklearn.metrics import precision_score, recall_score, f1_score

def solve(y_true: np.ndarray, y_proba: np.ndarray, threshold: float) -> pd.DataFrame:
    # Threshold y_proba and return 1-row DataFrame with precision, recall, f1
    pass
`,
    setupCode: `import numpy as np\nimport pandas as pd\nfrom sklearn.metrics import precision_score, recall_score, f1_score`,
    solutionCode: `import numpy as np
import pandas as pd
from sklearn.metrics import precision_score, recall_score, f1_score

def solve(y_true: np.ndarray, y_proba: np.ndarray, threshold: float) -> pd.DataFrame:
    y_pred = (np.asarray(y_proba) >= threshold).astype(int)
    return pd.DataFrame([{
        "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
    }])
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Convert probabilities via `y_pred = (np.asarray(y_proba) >= threshold).astype(int)`.",
      "Pass `zero_division=0` to avoid warnings when a high threshold predicts all zeros.",
    ],
    editorialMd: `### Decision Thresholding & Safe Metric Computation
Tuning the probability cutoff shifts the precision-recall trade-off without retraining the underlying classifier.`,
    testCases: [
      {
        id: "sk-017-c1",
        ordinal: 1,
        label: "Standard 0.5 Threshold",
        isHidden: false,
        assertionType: "dataframe_equal",
        caseSetupCode: `y_true = np.array([1, 1, 0, 1, 0, 0]); y_proba = np.array([0.9, 0.6, 0.7, 0.3, 0.2, 0.1]); threshold = 0.5`,
        expectedCode: `__actual__ = __user_ns__["solve"](y_true, y_proba, threshold)
__expected__ = pd.DataFrame([{"precision": 0.6667, "recall": 0.6667, "f1": 0.6667}])`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "6 samples, threshold=0.5 (TP=2, FP=1, FN=1)",
        visibleExpectedSummary: "precision=0.6667, recall=0.6667, f1=0.6667",
      },
      {
        id: "sk-017-c2",
        ordinal: 2,
        label: "Zero Positive Predictions Edge Case",
        isHidden: true,
        assertionType: "dataframe_equal",
        caseSetupCode: `y_true = np.array([1, 0, 1]); y_proba = np.array([0.4, 0.2, 0.3]); threshold = 0.9`,
        expectedCode: `__actual__ = __user_ns__["solve"](y_true, y_proba, threshold)
__expected__ = pd.DataFrame([{"precision": 0.0, "recall": 0.0, "f1": 0.0}])`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-sk-018",
    slug: "sklearn-missing-indicator-imputation",
    ordinal: 18,
    title: "Median Imputation with Missingness Indicator",
    track: "scikit-learn",
    difficulty: "medium",
    complexityScore: 3,
    tags: ["Preprocessing", "Imputation"],
    sourceRepo: "scikit-learn/scikit-learn",
    sourceUrl: "https://github.com/scikit-learn/scikit-learn",
    license: "BSD-3-Clause",
    attributionText: "Adapted from official scikit-learn Imputation User Guide",
    descriptionMd: `When missingness itself is informative, we want both median-imputed values and binary missingness flags.

Given \`X_train\` and \`X_test\` (with \`np.nan\` entries), fit a \`SimpleImputer(strategy="median", add_indicator=True)\` on \`X_train\` and return \`imputer.transform(X_test)\`.`,
    schemaPreview: {
      kind: "sklearn_dataset",
      entities: [
        { name: "X_train", shape: [4, 2], summary: "Float matrix containing NaN values in column 0." },
        { name: "X_test", shape: [2, 2], summary: "Test matrix with missing entries." },
      ],
    },
    starterCode: `import numpy as np
from sklearn.impute import SimpleImputer

def solve(X_train: np.ndarray, X_test: np.ndarray) -> np.ndarray:
    # Fit SimpleImputer(strategy='median', add_indicator=True) on X_train and transform X_test
    pass
`,
    setupCode: `import numpy as np\nfrom sklearn.impute import SimpleImputer`,
    solutionCode: `import numpy as np
from sklearn.impute import SimpleImputer

def solve(X_train: np.ndarray, X_test: np.ndarray) -> np.ndarray:
    imp = SimpleImputer(strategy="median", add_indicator=True)
    imp.fit(X_train)
    return imp.transform(X_test)
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Passing `add_indicator=True` automatically appends binary columns for features that had missing values in `X_train`.",
    ],
    editorialMd: `### Preserving Informative Missingness
\`SimpleImputer(..., add_indicator=True)\` appends indicator columns only for features with missing values observed at \`fit\` time, avoiding data leakage while giving downstream linear/tree models explicit missingness signal.`,
    testCases: [
      {
        id: "sk-018-c1",
        ordinal: 1,
        label: "Column 0 Missing Values",
        isHidden: false,
        assertionType: "ndarray_allclose",
        caseSetupCode: `X_train = np.array([[1.0, 10.0], [np.nan, 20.0], [5.0, 30.0], [9.0, 40.0]]); X_test = np.array([[np.nan, 50.0], [3.0, 60.0]])`,
        expectedCode: `__actual__ = __user_ns__["solve"](X_train, X_test)
__expected__ = np.array([[5.0, 50.0, 1.0], [3.0, 60.0, 0.0]], dtype=np.float64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "X_train col 0 median=5.0 with NaN; X_test has NaN in row 0",
        visibleExpectedSummary: "[[5.0, 50.0, 1.0], [3.0, 60.0, 0.0]]",
      },
      {
        id: "sk-018-c2",
        ordinal: 2,
        label: "Both Columns Missing",
        isHidden: true,
        assertionType: "ndarray_allclose",
        caseSetupCode: `X_train = np.array([[2.0, np.nan], [np.nan, 10.0], [6.0, 30.0]]); X_test = np.array([[np.nan, np.nan]])`,
        expectedCode: `__actual__ = __user_ns__["solve"](X_train, X_test)
__expected__ = np.array([[4.0, 20.0, 1.0, 1.0]], dtype=np.float64)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
      },
    ],
  },
  {
    id: "prob-sk-019",
    slug: "sklearn-leakage-free-column-pipeline",
    ordinal: 19,
    title: "Leakage-Free Mixed-Type ColumnTransformer Pipeline",
    track: "scikit-learn",
    difficulty: "hard",
    complexityScore: 6,
    tags: ["Pipelines", "ColumnTransformer", "Preprocessing"],
    sourceRepo: "scikit-learn/scikit-learn",
    sourceUrl: "https://github.com/scikit-learn/scikit-learn",
    license: "BSD-3-Clause",
    attributionText: "Adapted from official scikit-learn ColumnTransformer with Mixed Types Example",
    descriptionMd: `Build and fit a scikit-learn \`Pipeline\` on mixed numeric and categorical DataFrame \`X_train\` and binary target \`y_train\`:

1. Numeric columns: \`SimpleImputer(strategy="median")\` followed by \`StandardScaler()\`.
2. Categorical columns: \`SimpleImputer(strategy="most_frequent")\` followed by \`OneHotEncoder(handle_unknown="ignore")\`.
3. Final estimator: \`LogisticRegression(random_state=42)\`.

Return the **fitted** \`Pipeline\` so the grading harness can score \`roc_auc_score\` on a held-out test set containing **unseen categories** and missing values.`,
    schemaPreview: {
      kind: "sklearn_dataset",
      entities: [
        {
          name: "X_train",
          shape: [40, 4],
          columns: [
            { name: "age", dtype: "float64", nullable: true },
            { name: "income", dtype: "float64", nullable: true },
            { name: "segment", dtype: "object", nullable: true },
            { name: "region", dtype: "object" },
          ],
        },
      ],
    },
    starterCode: `import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def solve(X_train: pd.DataFrame, y_train: pd.Series) -> Pipeline:
    # Build and return a fitted mixed-type Pipeline resilient to NaNs and unseen categories
    pass
`,
    setupCode: `import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.utils.validation import check_is_fitted`,
    solutionCode: `import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def solve(X_train: pd.DataFrame, y_train: pd.Series) -> Pipeline:
    num_cols = X_train.select_dtypes(include="number").columns.tolist()
    cat_cols = X_train.select_dtypes(exclude="number").columns.tolist()

    num_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    cat_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ])

    prep = ColumnTransformer([
        ("num", num_pipe, num_cols),
        ("cat", cat_pipe, cat_cols),
    ])
    model = Pipeline([
        ("prep", prep),
        ("clf", LogisticRegression(random_state=42)),
    ])
    return model.fit(X_train, y_train)
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Split columns dynamically with `X_train.select_dtypes(include='number')` and `exclude='number'`.",
      "Set `OneHotEncoder(handle_unknown='ignore')` so unseen categories in `X_test` do not raise `ValueError`.",
    ],
    editorialMd: `### Production-Grade Mixed-Type Pipelines
Encapsulating imputation, scaling, one-hot encoding, and classification inside a single \`Pipeline\` prevents train/test leakage and handles unseen inference categories cleanly.`,
    testCases: [
      {
        id: "sk-019-c1",
        ordinal: 1,
        label: "Held-Out ROC-AUC With Unseen Category & NaNs",
        isHidden: false,
        assertionType: "sklearn_metric",
        metricThreshold: 0.85,
        caseSetupCode: `rng = np.random.default_rng(42)
n_tr = 60
y_train = pd.Series((rng.random(n_tr) > 0.5).astype(int))
X_train = pd.DataFrame({
    "age": np.where(y_train == 1, rng.normal(45, 5, n_tr), rng.normal(25, 5, n_tr)),
    "income": np.where(y_train == 1, rng.normal(95, 10, n_tr), rng.normal(45, 10, n_tr)),
    "segment": np.where(y_train == 1, "enterprise", "starter"),
    "region": rng.choice(["EU", "US"], size=n_tr),
})
X_train.loc[0, "age"] = np.nan
X_train.loc[1, "segment"] = None

n_te = 20
y_test = pd.Series(([0]*10) + ([1]*10))
X_test = pd.DataFrame({
    "age": np.concatenate([rng.normal(25, 4, 10), rng.normal(45, 4, 10)]),
    "income": np.concatenate([rng.normal(45, 8, 10), rng.normal(95, 8, 10)]),
    "segment": (["starter"]*9) + ["brand_new_tier"] + (["enterprise"]*10),
    "region": (["EU"]*10) + (["US"]*10),
})
X_test.loc[2, "income"] = np.nan`,
        expectedCode: `pipe = __user_ns__["solve"](X_train.copy(), y_train.copy())
check_is_fitted(pipe)
probs = pipe.predict_proba(X_test)[:, 1]
__actual__ = float(roc_auc_score(y_test, probs))
__expected__ = 0.98`,
        checkOrder: true,
        checkDtype: false,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "60 train rows + 20 test rows containing NaNs and unseen segment='brand_new_tier'",
        visibleExpectedSummary: "Fitted Pipeline achieving ROC-AUC >= 0.85 on held-out test set",
      },
    ],
  },
  {
    id: "prob-sk-020",
    slug: "sklearn-stratified-cv-ridge-selection",
    ordinal: 20,
    title: "Stratified K-Fold Cross-Validated Model Selection",
    track: "scikit-learn",
    difficulty: "medium",
    complexityScore: 5,
    tags: ["Cross-Validation", "Pipelines", "Model Selection"],
    sourceRepo: "scikit-learn/scikit-learn",
    sourceUrl: "https://github.com/scikit-learn/scikit-learn",
    license: "BSD-3-Clause",
    attributionText: "Adapted from official scikit-learn Cross-Validation Guide",
    descriptionMd: `Given \`X\`, binary target \`y\`, and a list of regularization strengths \`c_values\`, evaluate \`Pipeline([("scaler", StandardScaler()), ("clf", LogisticRegression(C=c, random_state=42))])\` using **5-fold \`StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\`** scored by \`accuracy\`.

Return a DataFrame with columns \`["C", "mean_accuracy"]\` sorted by \`mean_accuracy\` descending, then \`C\` ascending, with \`mean_accuracy\` rounded to 4 decimals and reset index.`,
    schemaPreview: {
      kind: "sklearn_dataset",
      entities: [
        { name: "X", shape: [60, 4], summary: "Numeric classification feature matrix." },
        { name: "c_values", shape: [3], summary: "Candidate C grid, e.g., [0.01, 1.0, 10.0]." },
      ],
    },
    starterCode: `import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

def solve(X: np.ndarray, y: np.ndarray, c_values: list[float]) -> pd.DataFrame:
    # Evaluate each C with 5-fold StratifiedKFold and return sorted DataFrame
    pass
`,
    setupCode: `import numpy as np
import pandas as pd
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler`,
    solutionCode: `import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

def solve(X: np.ndarray, y: np.ndarray, c_values: list[float]) -> pd.DataFrame:
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    rows = []
    for c in c_values:
        pipe = Pipeline([
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(C=c, random_state=42)),
        ])
        scores = cross_val_score(pipe, X, y, cv=cv, scoring="accuracy")
        rows.append({"C": float(c), "mean_accuracy": round(float(scores.mean()), 4)})
    return pd.DataFrame(rows).sort_values(by=["mean_accuracy", "C"], ascending=[False, True]).reset_index(drop=True)
`,
    entryFunctionOrVar: "solve",
    hints: [
      "Always wrap `StandardScaler` inside `Pipeline` before passing to `cross_val_score` so scaling happens inside each fold.",
    ],
    editorialMd: `### Fold-Isolated Preprocessing
Placing \`StandardScaler\` inside the \`Pipeline\` ensures each validation fold is scaled strictly using its corresponding 4 training folds.`,
    testCases: [
      {
        id: "sk-020-c1",
        ordinal: 1,
        label: "Three Regularization Strengths",
        isHidden: false,
        assertionType: "dataframe_equal",
        caseSetupCode: `X, y = make_classification(n_samples=60, n_features=4, n_informative=3, n_redundant=0, random_state=42)
c_values = [0.01, 1.0, 10.0]`,
        expectedCode: `__actual__ = __user_ns__["solve"](X, y, c_values)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
rows = []
for c in c_values:
    pipe = Pipeline([("scaler", StandardScaler()), ("clf", LogisticRegression(C=c, random_state=42))])
    rows.append({"C": float(c), "mean_accuracy": round(float(cross_val_score(pipe, X, y, cv=cv, scoring="accuracy").mean()), 4)})
__expected__ = pd.DataFrame(rows).sort_values(by=["mean_accuracy", "C"], ascending=[False, True]).reset_index(drop=True)`,
        checkOrder: true,
        checkDtype: true,
        rtol: 1e-4,
        atol: 1e-6,
        visibleInputSummary: "Synthetic 60x4 dataset, c_values=[0.01, 1.0, 10.0]",
        visibleExpectedSummary: "3x2 DataFrame sorted by mean_accuracy desc, C asc",
      },
    ],
  },
];

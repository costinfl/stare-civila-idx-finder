"""Batch start pages from page counts (PDFsharp page tree or a linearized PDF's
/N) and, as a last resort, from file names (run: python tests/test_batch_starts.py)."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import batches  # noqa: E402
import names_export  # noqa: E402

failures = 0


def check(name, got, want):
    global failures
    failures += got != want
    print(f"{'ok  ' if got == want else 'FAIL'} {name}{'' if got == want else f': got {got}, want {want}'}")


linearized = b"%PDF-1.5\n%\xe2\xe3\xcf\xd3\n167 0 obj\n<</Linearized 1/O 170/H [ 579 273]/L 100357623/E 1831991/N 51/T 100354148>>\nendobj\n"
pdfsharp = b"%PDF-1.4\n1 0 obj\n<<\n/Type /Pages\n/Count 216\n/Kids [3 0 R]\n>>\nendobj\n"
check("page count from a linearized PDF", batches.root_page_count(linearized), 51)
check("page count from a PDFsharp page tree", batches.root_page_count(pdfsharp), 216)
check("no page count", batches.root_page_count(b"%PDF-1.5\n1 0 obj\n<</Type/Catalog>>\nendobj\n"), None)

S = names_export.batch_starts
check("counts give the starts (Iasi 12299955)", S([[1, "IS-…-00015_1.pdf", 51, 1], [2, "IS-…-00015_2.pdf", 44, None]]), [[1, 1], [2, 52]])
check("bookmark starts win", S([[1, "a_01.PDF", None, 1], [2, "a_02.PDF", 216, 201], [3, "a_03.PDF", 125, 417]]), [[1, 1], [2, 201], [3, 417]])
check("file names give the starts (_0001, _0066)", S([[1, "BN-…-00026_0001.pdf", None, 1], [2, "BN-…-00026_0066.pdf", None, None]]), [[1, 1], [2, 66]])
check("_01/_02 are batch numbers, not starts", S([[1, "X_01.pdf", None, 1], [2, "X_02.pdf", None, None]]), [[1, 1], [2, None]])
check("decreasing numbers are not starts", S([[1, "X_0001.pdf", None, 1], [2, "X_0090.pdf", None, None], [3, "X_0050.pdf", None, None]]), [[1, 1], [2, None], [3, None]])
check("counts win over file names", S([[1, "X_0001.pdf", 40, 1], [2, "X_0066.pdf", None, None]]), [[1, 1], [2, 41]])

print(f"{'all' if not failures else failures} batch-start checks {'pass' if not failures else 'failed'}")
sys.exit(1 if failures else 0)

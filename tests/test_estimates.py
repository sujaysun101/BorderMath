
import unittest,sys; sys.path.insert(0,"tools")
from estimates import Estimate, EstimateBook, total
class T(unittest.TestCase):
 def test_save_reopen(self):
  book=EstimateBook(); e=Estimate("trip","2026-12-25",[("toll",12.0),("fuel",30.0)])
  book.save(e); back=book.reopen("trip")
  self.assertEqual(total(back),42.0); self.assertEqual(book.list_saved(),[("trip","2026-12-25",42.0)])
  with self.assertRaises(ValueError): book.reopen("missing")
if __name__=="__main__": unittest.main()

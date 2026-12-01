import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import repo

class BranchPolicy(unittest.TestCase):
    def test_allowed(self):
        for x in ('feature/bonfire-intro','feature/global-inventory','fix/descending-camera','docs/update-animation-spec','refactor/scene-controller','test/navigation','chore/tooling'):
            self.assertTrue(repo.valid_branch(x))
    def test_rejected(self):
        for x in ('main','master','HEAD','feature/','feature/a/b','feature/A','feature/foo bar','release/v1.0','feature/foo\n'):
            self.assertFalse(repo.valid_branch(x))
    def test_origin(self):
        for x in ('https://github.com/user/repo.git','git@github.com:user/repo.git','ssh://git@github.com/user/repo','https://github.com/user/repo'):
            self.assertEqual(repo.repo_slug(x), 'user/repo')
    def test_origin_invalid(self):
        for x in ('https://example.com/a/b','https://secret@github.com/a/b','/tmp/repo'):
            with self.assertRaises(ValueError): repo.repo_slug(x)
    def test_push_ref(self):
        ref='refs/heads/feature/bonfire-intro'
        self.assertTrue(repo.push_allowed(ref,ref,'a'*40))
        for remote in ('refs/heads/main','refs/tags/v1.0','refs/heads/feature/other'):
            self.assertFalse(repo.push_allowed(ref,remote,'a'*40))
        self.assertFalse(repo.push_allowed(ref,ref,'0'*40))
        self.assertFalse(repo.push_allowed('refs/heads/main','refs/heads/main','a'*40))
    def test_duplicate_detection(self):
        with self.assertRaises(ValueError): repo.unique([1,1],lambda x:x==1,'test')
    def test_publish_main_rejected_before_remote(self):
        with patch.object(repo,'current_branch',return_value='main'), patch.object(repo,'origin') as remote:
            with self.assertRaises(ValueError): repo.publish(1,'x','x')
            remote.assert_not_called()
    def test_start_main_rejected_before_remote(self):
        with patch.object(repo,'origin') as remote:
            with self.assertRaises(ValueError): repo.start(1,'main')
            remote.assert_not_called()

if __name__ == '__main__': unittest.main()

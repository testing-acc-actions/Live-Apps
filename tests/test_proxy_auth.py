import os
import unittest
from unittest.mock import patch

from backend.lambda_function import is_authorized_proxy_request


class ProxyAuthenticationTests(unittest.TestCase):
    def test_rejects_when_secret_is_not_configured(self):
        with patch.dict(os.environ, {}, clear=True):
            authorized, reason = is_authorized_proxy_request({"headers": {}})
        self.assertFalse(authorized)
        self.assertEqual(reason, "not_configured")

    def test_rejects_missing_header(self):
        with patch.dict(os.environ, {"SMARTCOMPARE_PROXY_SECRET": "test-secret"}):
            authorized, reason = is_authorized_proxy_request({"headers": {}})
        self.assertFalse(authorized)
        self.assertEqual(reason, "unauthorized")

    def test_rejects_wrong_header(self):
        with patch.dict(os.environ, {"SMARTCOMPARE_PROXY_SECRET": "test-secret"}):
            authorized, reason = is_authorized_proxy_request({
                "headers": {"x-smartcompare-proxy-secret": "wrong-secret"}
            })
        self.assertFalse(authorized)
        self.assertEqual(reason, "unauthorized")

    def test_accepts_matching_header_case_insensitively(self):
        with patch.dict(os.environ, {"SMARTCOMPARE_PROXY_SECRET": "test-secret"}):
            authorized, reason = is_authorized_proxy_request({
                "headers": {"X-SmartCompare-Proxy-Secret": "test-secret"}
            })
        self.assertTrue(authorized)
        self.assertIsNone(reason)


if __name__ == "__main__":
    unittest.main()

# Security

Leakcat reads the messages you type on the chat sites it runs on, so it is held to a strict rule:
it keeps everything in your browser and makes no network requests. Messages and findings are never
sent anywhere, and the engine hands back only where a secret is and its first few characters.

If you find a security problem, please don't open a public issue. That includes anything that
would let a web page read a message or a finding, a way to make the extension send data off the
machine, or a way to get the engine to return a whole secret.

Use GitHub's private vulnerability reporting instead (the **Security** tab of the repository, then
**Report a vulnerability**). Include what you found, how to reproduce it, and which version of the
extension you tested.

A secret that gets past the rules, or a harmless message that is stopped, is not a security
problem. Please open a normal issue for those (with a fake secret of the same shape, never a real
one).

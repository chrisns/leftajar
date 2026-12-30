# Signing on GitHub, with a key nobody holds

**On hold since 30 December 2026.** The plan is now a private Chrome Web Store item: `STORE.md`. This stays in case Google refuses it.

The signing key is made inside Google Cloud KMS and can never be taken out. GitHub asks Google to sign, and proves who it is with a pass that lasts minutes. There is no key file, no passphrase and no stored secret.

Chrome takes an update only if the extension's own key signed it, so signing with no lasting key at all (Sigstore, cosign) cannot replace that. It is added on top, for us: see "Proof".

`npm run release` builds here and shows what changed. After the yes, GitHub builds the same commit, signs it and hands it back. It is refused unless it holds, byte for byte, the files that were built here and agreed to, and its proof is right. An undo is built and signed there too, from the commit its code first went out from.

## Set up, once

1. Make a Google Cloud project for this alone, with billing on. The key costs about 6 US cents a month.
2. `gcloud auth login`, as its owner.
3. `bash kms-setup.sh <project id>`. It gives the new extension ID. Nothing uses it yet.

## The switch

**A new key is a new extension ID, so to Chrome it is a new extension.** Each laptop must be set up again, and what it had stored in the old one goes. Do it before a real child starts.

1. In `settings.json`, put the new ID in `extensionId` and add `"signOn": "github"`. Put the new ID in `INSTALL.md`, in both places. Merge that.
2. Move `history.json`, `kept/` and `staged/` out of `release/`, and keep them: they belong to the old extension.
3. Release with a number above the last one, by hand: `npm run release -- 0.3.0`.
4. In the Admin console, give Leftajar's unit the new ID with the same settings as the old one, and see it arrive. Only then take the old one out.
5. Delete the old key, its passphrase and the file in `passphraseCache`.

## Proof

Each package has a GitHub attestation: a Sigstore signature, made with a key that lasts minutes and written in a public log. It says that `release.yml` on `main` made this very file, and from which commit. A release checks it before it takes the package. To check one by hand:

```
gh attestation verify kept/leftajar-<version>.crx --repo chrisns/leftajar \
  --cert-identity https://github.com/chrisns/leftajar/.github/workflows/release.yml@refs/heads/main \
  --predicate-type https://github.com/chrisns/leftajar/signed-release/v1
```

If that hangs, the network offers IPv6 and does not carry it. Put `node src/reach.ts` in front.

Laptops do not check it. Chrome looks only at the key.

## Who could sign

Whoever can change the code on `main`, and whoever has the owner's GitHub or Google account. A fork, a branch or a pull request cannot, and only a commit that has passed CI is signed. Nobody is asked to approve each release: whoever can change the code owns it anyway.

## What could go wrong

- **GitHub or Google is down:** nothing can be signed, not even an undo. Laptops keep what they have.
- **The project or its billing is closed:** the key can be lost for good, and then every laptop must be set up again. Google keeps a key for 30 days after it is told to destroy it.

# Signing on GitHub, with the key in Google Cloud KMS

Chrome takes an update only if Leftajar's own key signed it, so GitHub cannot sign as itself. It can prove to Google who it is, and Google signs. No secret is kept on GitHub, and the key can be used but never read.

`npm run release` builds here and shows what changed. After the yes, GitHub builds the same commit and signs it. What comes back is refused unless it holds, byte for byte, the files that were built here and agreed to.

## Once

1. `gcloud auth login`, as the owner of the project.
2. `bash kms-setup.sh <project id>`. About 6 US cents a month.
3. Run the `copy-key-to-kms` command that it prints. It locks the key in memory for Google alone, and never writes it down unlocked. The extension's ID stays the same. Then run the `gh variable set` command that it prints.
4. Put `"signOn": "github"` in `settings.json`, and merge it.

Keep the key file, its passphrase and their offline copy. **An undo is still signed on this computer,** so it works when GitHub or Google does not.

## Who could sign

Whoever can put code on `main` or change `release.yml` there, whoever has the owner's GitHub or Google account, and nobody else: not a fork, a branch or a pull request. GitHub can also be told to wait for a person: Settings, Environments, `release`, Required reviewers. Then each release needs a tap on a phone.

A commit is signed only if `CI passed` on it. So a release from this computer does not run the tests again if GitHub has passed that very commit.

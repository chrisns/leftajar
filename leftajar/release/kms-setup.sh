#!/bin/bash
# Once, by a person who owns the Google Cloud project: bash release/kms-setup.sh <project id>
# Makes a place for the signing key in Google Cloud KMS, and lets one GitHub workflow of this repository sign with it. Safe to run again.
# It does not copy the key. That is the next command, which it prints. Costs about 6 US cents a month.
set -euo pipefail
project=${1:?Give the Google Cloud project ID}
place=europe-west2
g() { gcloud --quiet --project "$project" "$@"; }
have() { g "$@" >/dev/null 2>&1; }

repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
repo_id=$(gh api "repos/$repo" --jq .id)
number=$(g projects describe "$project" --format='value(projectNumber)')
echo "Project $project, repository $repo"

g services enable cloudkms.googleapis.com iam.googleapis.com sts.googleapis.com iamcredentials.googleapis.com
at=(--location "$place" --keyring leftajar)
have kms keyrings describe leftajar --location "$place" || g kms keyrings create leftajar --location "$place"
have kms keys describe signing "${at[@]}" || g kms keys create signing "${at[@]}" --purpose asymmetric-signing \
  --default-algorithm rsa-sign-pkcs1-2048-sha256 --protection-level software --skip-initial-version-creation --import-only
job=import-$(date +%Y%m%d%H%M%S) # one lasts three days
g kms import-jobs create "$job" "${at[@]}" --import-method rsa-oaep-3072-sha256-aes-256 --protection-level software

# Only a run of this repository, on main, in the environment `release`, from release.yml, is let in.
only="assertion.repository_id == '$repo_id' && assertion.ref == 'refs/heads/main' && assertion.environment == 'release' && assertion.job_workflow_ref == '$repo/.github/workflows/release.yml@refs/heads/main'"
pool=(--location global --workload-identity-pool leftajar-github)
have iam workload-identity-pools describe leftajar-github --location global || g iam workload-identity-pools create leftajar-github --location global --display-name 'Leftajar on GitHub'
provider=(leftajar "${pool[@]}" --attribute-mapping 'google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' --attribute-condition "$only")
if have iam workload-identity-pools providers describe leftajar "${pool[@]}"; then g iam workload-identity-pools providers update-oidc "${provider[@]}"
else g iam workload-identity-pools providers create-oidc "${provider[@]}" --issuer-uri https://token.actions.githubusercontent.com; fi
who="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/leftajar-github/attribute.repository_id/$repo_id"
for role in signer publicKeyViewer; do g kms keys add-iam-policy-binding signing "${at[@]}" --member "$who" --role "roles/cloudkms.$role" >/dev/null; done

printf '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}' | gh api -X PUT "repos/$repo/environments/release" --input - >/dev/null
gh api "repos/$repo/environments/release/deployment-branch-policies" --jq '.branch_policies[].name' | grep -qx main ||
  gh api -X POST "repos/$repo/environments/release/deployment-branch-policies" -f name=main >/dev/null
key=projects/$project/locations/$place/keyRings/leftajar/cryptoKeys/signing
gh variable set GOOGLE_PROJECT --body "$project"
gh variable set GOOGLE_IDENTITY_PROVIDER --body "projects/$number/locations/global/workloadIdentityPools/leftajar-github/providers/leftajar"
gh variable set LEFTAJAR_KMS_KEY --body "$key/cryptoKeyVersions/1"

echo "Ready. To copy the key, in release/:"
echo "  LEFTAJAR_KMS_TOKEN=\$(gcloud auth print-access-token) npm run copy-key-to-kms -- $key projects/$project/locations/$place/keyRings/leftajar/importJobs/$job"

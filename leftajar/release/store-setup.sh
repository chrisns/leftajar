#!/bin/bash
# Once, by a person who owns the Google Cloud project: bash release/store-setup.sh <project id> <publisher id> <item id>
# Makes a service account with no key and no rights in the project, and lets one GitHub workflow of this repository act as it.
# It can do nothing in the store until its address is added in the developer dashboard: STORE.md. Safe to run again. It costs nothing.
set -euo pipefail
project=${1:?Give the Google Cloud project ID} publisher=${2:?Give the publisher ID} item=${3:?Give the item ID}
[[ $item =~ ^[a-p]{32}$ ]] || { echo 'An item ID is 32 letters, a to p' >&2; exit 1; }
g() { gcloud --quiet --project "$project" "$@"; }
have() { g "$@" >/dev/null 2>&1; }

repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
repo_id=$(gh api "repos/$repo" --jq .id)
number=$(g projects describe "$project" --format='value(projectNumber)')
echo "Project $project, repository $repo"

g services enable chromewebstore.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com
account="leftajar-store@$project.iam.gserviceaccount.com"
have iam service-accounts describe "$account" || g iam service-accounts create leftajar-store --display-name 'Leftajar to the Chrome Web Store'

# Only a run of this repository, on main, in the environment `store`, from store.yml, is let in.
only="assertion.repository_id == '$repo_id' && assertion.ref == 'refs/heads/main' && assertion.environment == 'store' && assertion.workflow_ref == '$repo/.github/workflows/store.yml@refs/heads/main'"
pool=(--location global --workload-identity-pool leftajar-store)
have iam workload-identity-pools describe leftajar-store --location global || g iam workload-identity-pools create leftajar-store --location global --display-name 'Leftajar to the store'
provider=(github "${pool[@]}" --attribute-mapping 'google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' --attribute-condition "$only")
if have iam workload-identity-pools providers describe github "${pool[@]}"; then g iam workload-identity-pools providers update-oidc "${provider[@]}"
else g iam workload-identity-pools providers create-oidc "${provider[@]}" --issuer-uri https://token.actions.githubusercontent.com; fi
g iam service-accounts add-iam-policy-binding "$account" --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/leftajar-store/attribute.repository_id/$repo_id" >/dev/null

printf '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}' | gh api -X PUT "repos/$repo/environments/store" --input - >/dev/null
gh api "repos/$repo/environments/store/deployment-branch-policies" --jq '.branch_policies[].name' | grep -qx main ||
  gh api -X POST "repos/$repo/environments/store/deployment-branch-policies" -f name=main >/dev/null
gh variable set STORE_IDENTITY_PROVIDER --body "projects/$number/locations/global/workloadIdentityPools/leftajar-store/providers/github"
gh variable set STORE_ACCOUNT --body "$account"
gh variable set STORE_PUBLISHER --body "$publisher"
gh variable set STORE_ITEM --body "$item"
echo "Ready. Now add this address in the developer dashboard, under Account: $account"

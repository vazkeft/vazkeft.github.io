# vazkeft.github.io

Mirror of the Vazkeft LLC website at https://vazkeft.github.io/.

The site's source lives in [vazkeft/vazkeft.com](https://github.com/vazkeft/vazkeft.com),
which deploys to https://vazkeft.com/. This repo holds only
`.github/workflows/mirror.yml`, which checks out that repo and deploys the same
files here without a custom domain. It runs when vazkeft.com deploys, every six
hours as a fallback, and on demand from the Actions tab.

Make site changes in vazkeft/vazkeft.com, not here.

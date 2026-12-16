# Changelog

<!-- <START NEW CHANGELOG ENTRY> -->

## 0.6.6

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.6.5...3d4e83cd0735953ce4c5a097993a15821533bb0e))

### Enhancements made

- Design draft workflows
  - 263 remove previous draft component canvas crud buttons [#265](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/265) ([@KoenGreuell](https://github.com/KoenGreuell))
  - 257 edit title and io in a single dialog [#258](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/258) ([@KoenGreuell](https://github.com/KoenGreuell))
  - Add delete IO action [#256](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/256) ([@KoenGreuell](https://github.com/KoenGreuell))
  - Show the Add IO buttons for WF components owned by the user [#252](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/252) ([@KoenGreuell](https://github.com/KoenGreuell))
  - 221 modify existing input and output names of a draft component [#251](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/251) ([@KoenGreuell](https://github.com/KoenGreuell), [@gpelouze](https://github.com/gpelouze))
- Show the workflow components descriptoin
  - Don't copy the cell.title into the description field. [#261](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/261) ([@KoenGreuell](https://github.com/KoenGreuell))
- Add workflow runs to the catalogue and show list [#260](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/260) ([@gpelouze](https://github.com/gpelouze))
- Increase the number of characters shown on component's title and input/output
  - 266 increase space for the title and io of components on the canvas [#267](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/267) ([@KoenGreuell](https://github.com/KoenGreuell))

### Bugs fixed

- 200 the set maximum splits button requires double clicking [#268](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/268) ([@KoenGreuell](https://github.com/KoenGreuell))
- Restore component sharing in the experiment manager
  - CellShareDialog.tsx sends the latest shared_with_scopes on apply [#249](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/249) ([@KoenGreuell](https://github.com/KoenGreuell))
- Design draft workflows
  - 224 validate user owns the component [#244](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/244) ([@KoenGreuell](https://github.com/KoenGreuell), [@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- remove youtube link from ui-tests/README.md [#264](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/264) ([@gpelouze](https://github.com/gpelouze))
- Bump brace-expansion from 1.1.16 to 1.1.22 [#243](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/243) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-11-25&to=2026-12-15&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-11-25..2026-12-15&type=Issues)) | @KoenGreuell ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3AKoenGreuell+updated%3A2026-11-25..2026-12-15&type=Issues))

<!-- <END NEW CHANGELOG ENTRY> -->

## 0.6.5

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.6.5-alpha...4f8292ad661e0f58a03d8acf5bc8aabfafa5f68e))

### Enhancements made

- 215 create a draft workflow component in the experiment manager [#232](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/232) ([@KoenGreuell](https://github.com/KoenGreuell), [@gpelouze](https://github.com/gpelouze))

### Bugs fixed

- Replace minio with seaweedfs in dev docker compose [#236](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/236) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump postcss-selector-parser from 6.1.4 to 6.1.5 [#230](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/230) ([@gpelouze](https://github.com/gpelouze))
- Bump fast-uri from 3.1.6 to 3.1.9 [#229](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/229) ([@gpelouze](https://github.com/gpelouze))
- Bump dompurify from 3.4.14 to 3.4.17 [#228](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/228) ([@gpelouze](https://github.com/gpelouze))
- Bump storybook from 9.1.17 to 9.1.21 [#227](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/227) ([@gpelouze](https://github.com/gpelouze))
- Bump js-yaml from 3.15.1 to 3.15.2 [#211](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/211) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-10-13&to=2026-11-25&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-10-13..2026-11-25&type=Issues)) | @KoenGreuell ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3AKoenGreuell+updated%3A2026-10-13..2026-11-25&type=Issues))

## 0.6.4

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.6.3...22becf3c130afacbafaebfd3b831a91a51a4eea6))

### Bugs fixed

- Fix #209 Workflow export fails with `Error submitting workflow: 'NoneType' object is not iterable` [#210](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/210) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump browserslist from 4.24.4 to 4.28.9 [#207](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/207) ([@gpelouze](https://github.com/gpelouze))
- Bump postcss-selector-parser from 6.1.2 to 6.1.4 [#206](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/206) ([@gpelouze](https://github.com/gpelouze))
- Bump the jupyterlab group across 1 directory with 6 updates [#203](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/203) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-08-31&to=2026-09-09&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-08-31..2026-09-09&type=Issues))

## 0.6.3

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.6.2...7b54fc4cf6d25ae13a4054e29384b4a2b93a2aef))

### Enhancements made

- Show cells containerization status [#202](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/202) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump nanoid from 3.3.11 to 3.3.18 [#199](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/199) ([@gpelouze](https://github.com/gpelouze))
- Bump js-yaml from 3.15.0 to 3.15.1 [#198](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/198) ([@gpelouze](https://github.com/gpelouze))
- Bump dompurify from 3.4.11 to 3.4.14 [#197](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/197) ([@gpelouze](https://github.com/gpelouze))
- Bump mermaid from 11.16.0 to 11.17.2 [#196](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/196) ([@gpelouze](https://github.com/gpelouze))
- Bump fast-uri from 3.1.2 to 3.1.6 [#195](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/195) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/setup-python from 6 to 7 [#193](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/193) ([@gpelouze](https://github.com/gpelouze))
- Bump brace-expansion from 1.1.11 to 1.1.16 [#192](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/192) ([@gpelouze](https://github.com/gpelouze))
- Bump tar from 7.5.16 to 7.5.22 [#191](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/191) ([@gpelouze](https://github.com/gpelouze))
- Bump shell-quote from 1.8.4 to 1.10.0 [#190](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/190) ([@gpelouze](https://github.com/gpelouze))
- Bump the jupyterlab group with 6 updates [#182](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/182) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/checkout from 6 to 7 [#181](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/181) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/cache from 5 to 6 [#180](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/180) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-07-01&to=2026-08-31&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-07-01..2026-08-31&type=Issues))

## 0.6.2

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.6.1...6030998044d3e837aeb8b0d5c534db62c1063dbc))

### Bugs fixed

- Fix #178 Cannot open old naavrewf2 files without `.properties.params` [#179](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/179) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-07-01&to=2026-07-01&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-07-01..2026-07-01&type=Issues))

## 0.6.1

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.6.0...da0fb291d1fc4b7e20a01bf64ca5b176b96e83fa))

### Enhancements made

- Allow users to customize param_max_branches for splitters [#176](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/176) ([@gpelouze](https://github.com/gpelouze))
- Display run workflow dialog over workflow instead of page [#175](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/175) ([@gpelouze](https://github.com/gpelouze))
- Allow custom interval between recurring workflow runs [#174](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/174) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump js-yaml from 3.14.2 to 3.15.0 [#177](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/177) ([@gpelouze](https://github.com/gpelouze))
- Bump form-data from 4.0.4 to 4.0.6 [#173](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/173) ([@gpelouze](https://github.com/gpelouze))
- Bump @babel/core from 7.26.0 to 7.29.7 [#172](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/172) ([@gpelouze](https://github.com/gpelouze))
- Bump tar from 7.5.11 to 7.5.16 [#171](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/171) ([@gpelouze](https://github.com/gpelouze))
- Bump dompurify from 3.4.2 to 3.4.11 [#170](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/170) ([@gpelouze](https://github.com/gpelouze))
- Bump shell-quote from 1.8.2 to 1.8.4 [#167](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/167) ([@gpelouze](https://github.com/gpelouze))
- Bump ws from 8.18.0 to 8.21.0 [#166](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/166) ([@gpelouze](https://github.com/gpelouze))
- Bump @tootallnate/once from 2.0.0 to 2.0.1 [#165](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/165) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-05-12&to=2026-07-01&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-05-12..2026-07-01&type=Issues))

## 0.6.0

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.5.1...2778ced25dabc02e5386bf1605d980b318563316))

### Maintenance and upkeep improvements

- Replace asset `.next_version` with `.versions` [#164](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/164) ([@gpelouze](https://github.com/gpelouze))
- Bump mermaid from 11.12.3 to 11.15.0 [#162](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/162) ([@gpelouze](https://github.com/gpelouze))
- Bump @babel/plugin-transform-modules-systemjs from 7.25.9 to 7.29.4 [#161](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/161) ([@gpelouze](https://github.com/gpelouze))
- Bump fast-uri from 3.0.5 to 3.1.2 [#160](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/160) ([@gpelouze](https://github.com/gpelouze))
- Bump the jupyterlab group with 6 updates [#155](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/155) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-05-01&to=2026-05-12&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-05-01..2026-05-12&type=Issues))

## 0.5.1

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.5.0...4663ad0c1ae2a5918fe0b1d824ae853dbde32f13))

### Bugs fixed

- Fix #151 Cell list filters drop down takes up the whole screen [#153](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/153) ([@gpelouze](https://github.com/gpelouze))
- Fix #150 Sharing popup leads users to think sharing status is updated, while it is not [#152](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/152) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Remove redundent values from params and secrets values list when submitting a workflow [#154](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/154) ([@gpelouze](https://github.com/gpelouze))
- Bump dompurify from 3.3.3 to 3.4.1 [#149](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/149) ([@gpelouze](https://github.com/gpelouze))
- Bump lodash from 4.17.23 to 4.18.1 [#146](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/146) ([@gpelouze](https://github.com/gpelouze))
- Bump the jupyterlab group with 6 updates [#143](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/143) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/create-github-app-token from 2 to 3 [#142](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/142) ([@gpelouze](https://github.com/gpelouze))
- Bump picomatch from 2.3.1 to 2.3.2 [#141](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/141) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-04-20&to=2026-05-01&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-04-20..2026-05-01&type=Issues))

## 0.5.0

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.13...db15530978b91cae2f6f16a7cd6408d445a91646))

### Enhancements made

- Show params and secrets form when workflow contains draft cells [#136](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/136) ([@gpelouze](https://github.com/gpelouze))
- Update workflow submit payload to send cell-scoped secrets and params [#135](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/135) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump yaml from 1.10.2 to 1.10.3 [#140](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/140) ([@gpelouze](https://github.com/gpelouze))
- Bump flatted from 3.3.2 to 3.4.2 [#139](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/139) ([@gpelouze](https://github.com/gpelouze))
- Bump lodash-es from 4.17.21 to 4.17.23 [#138](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/138) ([@gpelouze](https://github.com/gpelouze))
- Bump dompurify from 3.3.0 to 3.3.3 [#137](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/137) ([@gpelouze](https://github.com/gpelouze))
- Bump tar from 7.5.9 to 7.5.11 [#133](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/133) ([@gpelouze](https://github.com/gpelouze))
- Bump the mui group with 3 updates [#129](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/129) ([@gpelouze](https://github.com/gpelouze))
- Bump the jupyterlab group with 6 updates [#128](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/128) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/download-artifact from 7 to 8 [#127](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/127) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/upload-artifact from 6 to 7 [#126](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/126) ([@gpelouze](https://github.com/gpelouze))
- Bump ajv from 6.12.6 to 6.14.0 [#122](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/122) ([@gpelouze](https://github.com/gpelouze))
- Bump tar from 7.5.7 to 7.5.9 [#121](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/121) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-02-16&to=2026-04-20&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-02-16..2026-04-20&type=Issues))

## 0.4.13

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.12...e3221445d4b0a6f8f8e9cd59a6b37bc722b08b44))

### Bugs fixed

- Fix #95 Empty workflow on page reload [#120](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/120) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-02-06&to=2026-02-16&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-02-06..2026-02-16&type=Issues))

## 0.4.12

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.11...e1da3f57ea906f2c2be4a91283d515cb8fba6bab))

### Maintenance and upkeep improvements

- Bump webpack from 5.101.3 to 5.105.0 [#119](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/119) ([@gpelouze](https://github.com/gpelouze))
- Bump css-loader from 6.11.0 to 7.1.3 [#116](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/116) ([@gpelouze](https://github.com/gpelouze))
- Bump the mui group with 3 updates [#115](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/115) ([@gpelouze](https://github.com/gpelouze))
- Bump tar from 7.5.3 to 7.5.7 [#114](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/114) ([@gpelouze](https://github.com/gpelouze))
- Bump lodash from 4.17.21 to 4.17.23 [#111](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/111) ([@gpelouze](https://github.com/gpelouze))

### Documentation improvements

- Change title of catalog and special components [#118](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/118) ([@KoenGreuell](https://github.com/KoenGreuell), [@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-01-20&to=2026-02-06&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-01-20..2026-02-06&type=Issues)) | @KoenGreuell ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3AKoenGreuell+updated%3A2026-01-20..2026-02-06&type=Issues))

## 0.4.11

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.10...2ec5d99ab0545c4d156dc909cd88f4f8def8208a))

### Bugs fixed

- Fix #108 Cannot submit workflows that contain NO draft cell [#109](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/109) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-01-19&to=2026-01-20&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-01-19..2026-01-20&type=Issues))

## 0.4.10

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.9...8c736cbe5e69eeac1fdc2dfab42e89e7dc4860c3))

### Enhancements made

- Add support for draft workflow components [#107](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/107) ([@gpelouze](https://github.com/gpelouze))
- Add NaaVRE menu entry [#104](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/104) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump tar from 7.4.3 to 7.5.3 [#105](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/105) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2026-01-09&to=2026-01-19&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2026-01-09..2026-01-19&type=Issues))

## 0.4.9

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.8...b4558fdd996c559d8c7fda58ac5e27598a830ccf))

### Maintenance and upkeep improvements

- Bump storybook from 9.1.7 to 9.1.17 [#103](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/103) ([@gpelouze](https://github.com/gpelouze))
- Bump the mui group with 3 updates [#100](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/100) ([@gpelouze](https://github.com/gpelouze))
- Bump the jupyterlab group with 6 updates [#99](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/99) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/cache from 4 to 5 [#98](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/98) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/download-artifact from 6 to 7 [#97](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/97) ([@gpelouze](https://github.com/gpelouze))
- Bump actions/upload-artifact from 5 to 6 [#96](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/96) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-12-02&to=2026-01-09&type=c))

@gpelouze ([activity](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-12-02..2026-01-09&type=Issues))

## 0.4.8

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.7...e9718a9e1fab10c36b157bf45c14068b6423ab2b))

### Enhancements made

- Sort parameters alphabetically [#91](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/91) ([@gpelouze](https://github.com/gpelouze))
- Order cells by creation date instead of modification [#90](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/90) ([@gpelouze](https://github.com/gpelouze))
- Show workflow status and progress in jupyter lab [#89](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/89) ([@gpelouze](https://github.com/gpelouze))

### Bugs fixed

- Fix #81 Param is not shown when default_value is null [#92](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/92) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump @mui/x-date-pickers from 8.18.0 to 8.19.0 in the mui group [#86](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/86) ([@dependabot](https://github.com/dependabot))
- Bump actions/checkout from 5 to 6 [#85](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/85) ([@dependabot](https://github.com/dependabot))
- Bump js-yaml from 3.14.1 to 3.14.2 [#84](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/84) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-11-18&to=2025-12-02&type=c))

[@dependabot](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Adependabot+updated%3A2025-11-18..2025-12-02&type=Issues) | [@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-11-18..2025-12-02&type=Issues)

## 0.4.7

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.6...6ee03183ffb018527752c968621f354a8c90a168))

### Enhancements made

- Increase params input field width [#82](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/82) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump the jupyterlab group across 1 directory with 6 updates [#83](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/83) ([@dependabot](https://github.com/dependabot))
- Bump the mui group with 3 updates [#78](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/78) ([@dependabot](https://github.com/dependabot))
- Bump actions/download-artifact from 5 to 6 [#76](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/76) ([@dependabot](https://github.com/dependabot))
- Bump actions/upload-artifact from 4 to 5 [#75](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/75) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-10-09&to=2025-11-18&type=c))

[@dependabot](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Adependabot+updated%3A2025-10-09..2025-11-18&type=Issues) | [@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-10-09..2025-11-18&type=Issues)

## 0.4.6

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.5...4d7e6ebae108dfcf69255544d828681ae9210b0d))

### Bugs fixed

- Fix #73 Widget crashes when viewing cell info in older workflow [#74](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/74) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-10-08&to=2025-10-09&type=c))

[@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-10-08..2025-10-09&type=Issues)

## 0.4.5

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.4...f857bc9dff5a23b0de04cb7dcc76e40d976e769f))

### Enhancements made

- Improve workflow UI [#72](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/72) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-10-01&to=2025-10-08&type=c))

[@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-10-01..2025-10-08&type=Issues)

## 0.4.4

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.3...ba716ef1f1fce7a718d4dc47d0ff3d80e493711e))

### Bugs fixed

- Fix #63 Error running the workflow: Error: Domain is not allowed [#64](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/64) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump form-data from 4.0.1 to 4.0.4 [#70](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/70) ([@dependabot](https://github.com/dependabot))
- Bump msw from 2.11.2 to 2.11.3 [#69](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/69) ([@dependabot](https://github.com/dependabot))
- Bump @mui/x-date-pickers from 8.11.3 to 8.12.0 in the mui group [#67](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/67) ([@dependabot](https://github.com/dependabot))
- Bump the jupyterlab group with 5 updates [#66](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/66) ([@dependabot](https://github.com/dependabot))
- Bump actions/setup-python from 5 to 6 [#65](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/65) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-09-30&to=2025-10-01&type=c))

[@dependabot](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Adependabot+updated%3A2025-09-30..2025-10-01&type=Issues) | [@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-09-30..2025-10-01&type=Issues)

## 0.4.3

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.2...5b996657ccc4bc5545cdf18a8f466d1826bc542b))

### Bugs fixed

- Fix #60 Pagination is not handled when retrieving sharing scopes from the catalogue [#61](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/61) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-09-25&to=2025-09-30&type=c))

[@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-09-25..2025-09-30&type=Issues)

## 0.4.2

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.1...cb8981870d231ed8c7559a915100588a398642e3))

### Enhancements made

- Show and check sharing scopes based current virtual lab [#59](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/59) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump the mui group across 1 directory with 3 updates [#51](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/51) ([@dependabot](https://github.com/dependabot))
- Bump actions/download-artifact from 4 to 5 [#48](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/48) ([@dependabot](https://github.com/dependabot))
- Bump actions/checkout from 4 to 5 [#47](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/47) ([@dependabot](https://github.com/dependabot))
- Bump stylelint-prettier from 4.1.0 to 5.0.3 [#41](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/41) ([@dependabot](https://github.com/dependabot))
- Bump prettier from 3.4.2 to 3.6.2 [#40](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/40) ([@dependabot](https://github.com/dependabot))
- Bump the jupyterlab group with 5 updates [#38](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/38) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-09-23&to=2025-09-25&type=c))

[@dependabot](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Adependabot+updated%3A2025-09-23..2025-09-25&type=Issues) | [@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-09-23..2025-09-25&type=Issues)

## 0.4.1

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.4.0...0e670f8afeb9fb2ae1efbb3d852b41e329c02ed3))

### Bugs fixed

- Loosen dependency requirements [#57](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/57) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-09-23&to=2025-09-23&type=c))

[@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-09-23..2025-09-23&type=Issues)

## 0.4.0

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.3.1...8adb020ff3b6c57e07b44f4bc768a704339bf576))

### Enhancements made

- Add UI for cell sharing [#56](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/56) ([@gpelouze](https://github.com/gpelouze))
- Add toggle to show all / current versions of cells [#55](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/55) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-08-08&to=2025-09-23&type=c))

[@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-08-08..2025-09-23&type=Issues)

## 0.3.1

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.3.0...4b9423bfafea94a248dd3ea75ab3d7ae52116601))

### Bugs fixed

- Fix #43 Cells are not filtered by virtual lab [#44](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/44) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump rimraf from 5.0.10 to 6.0.1 [#37](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/37) ([@dependabot](https://github.com/dependabot))
- Bump source-map-loader from 1.1.3 to 5.0.0 [#36](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/36) ([@dependabot](https://github.com/dependabot))
- Bump the mui group with 3 updates [#35](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/35) ([@dependabot](https://github.com/dependabot))
- Bump the jupyterlab group with 5 updates [#34](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/34) ([@dependabot](https://github.com/dependabot))
- Bump @emotion/styled from 11.14.0 to 11.14.1 in the emotion group [#33](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/33) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-06-09&to=2025-08-08&type=c))

[@dependabot](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Adependabot+updated%3A2025-06-09..2025-08-08&type=Issues) | [@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-06-09..2025-08-08&type=Issues)

## 0.3.0

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.2.2...39345424f7132579ec9c59f79e752e9491405acc))

### Enhancements made

- Add UI for periodic workflows [#29](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/29) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump the mui group with 3 updates [#30](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/30) ([@dependabot](https://github.com/dependabot))
- Bump actions/create-github-app-token from 1 to 2 [#28](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/28) ([@dependabot](https://github.com/dependabot))
- Bump the mui group with 2 updates [#24](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/24) ([@dependabot](https://github.com/dependabot))
- Bump the jupyterlab group with 5 updates [#23](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/23) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-04-25&to=2025-06-09&type=c))

[@dependabot](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Adependabot+updated%3A2025-04-25..2025-06-09&type=Issues) | [@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-04-25..2025-06-09&type=Issues)

## 0.2.2

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.2.1...b428b2e700911f17e1071b32b9f7a893f1a9fb23))

### Bugs fixed

- Fix long cell name overflow in catalogue list [#21](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/21) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump @babel/runtime from 7.26.0 to 7.27.0 [#22](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/22) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-04-18&to=2025-04-25&type=c))

[@dependabot](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Adependabot+updated%3A2025-04-18..2025-04-25&type=Issues) | [@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-04-18..2025-04-25&type=Issues)

## 0.2.1

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.2.0...a33e857e9cc5fcdbb0de8ab0aed5fac3758e7dab))

### Enhancements made

- Add ordering searching for cells list [#18](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/18) ([@gpelouze](https://github.com/gpelouze))

### Bugs fixed

- Fix #15 [#16](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/16) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-04-03&to=2025-04-18&type=c))

[@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-04-03..2025-04-18&type=Issues)

## 0.2.0

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/v0.1.1...71643c1a291d9289cacfb96529689024e85e8e86))

### Enhancements made

- Dependency management [#9](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/9) ([@gpelouze](https://github.com/gpelouze))
- Usability fixes [#8](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/8) ([@gpelouze](https://github.com/gpelouze))
- Improve cells popup UI [#6](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/6) ([@gpelouze](https://github.com/gpelouze))

### Bugs fixed

- Show paginated cells list [#7](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/7) ([@gpelouze](https://github.com/gpelouze))

### Maintenance and upkeep improvements

- Bump typescript from 5.0.4 to 5.8.2 [#13](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/13) ([@dependabot](https://github.com/dependabot))
- Bump @typescript-eslint/parser from 6.21.0 to 8.29.0 [#12](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/12) ([@dependabot](https://github.com/dependabot))
- Bump style-loader from 3.3.4 to 4.0.0 [#11](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/11) ([@dependabot](https://github.com/dependabot))
- Bump the jupyterlab group with 5 updates [#10](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/10) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2025-03-17&to=2025-04-03&type=c))

[@dependabot](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Adependabot+updated%3A2025-03-17..2025-04-03&type=Issues) | [@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2025-03-17..2025-04-03&type=Issues)

## 0.1.1

([Full Changelog](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/compare/9825e42317aa6704645299dba5b3d222ab8c9901...846b7e7bc8688818684dcf886f44e45e49ee64dc))

### Bugs fixed

- fix #1 [#2](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/pull/2) ([@gpelouze](https://github.com/gpelouze))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/NaaVRE/NaaVRE-workflow-jupyterlab/graphs/contributors?from=2024-12-23&to=2025-03-17&type=c))

[@gpelouze](https://github.com/search?q=repo%3ANaaVRE%2FNaaVRE-workflow-jupyterlab+involves%3Agpelouze+updated%3A2024-12-23..2025-03-17&type=Issues)

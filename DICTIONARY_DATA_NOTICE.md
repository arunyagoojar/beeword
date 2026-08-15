# Dictionary data and attribution

This application stores dictionary meanings locally so normal use does not depend on a live third-party request.

- Complete senses are retrieved from the [Free Dictionary API](https://dictionaryapi.dev/). Individual records retain the license and source links returned by the API.
- Additional senses are retrieved from the free, no-key [Datamuse API](https://www.datamuse.com/api/) and deduplicated during the build. Datamuse definitions are derived from Wiktionary and WordNet.
- Plain-language meanings come from the [Simple English Wiktionary](https://simple.wiktionary.org/) dataset processed by [Kaikki/Wiktextract](https://kaikki.org/simplewiktionary/). This material is available under the same CC BY-SA and GFDL terms as Wiktionary.
- The source dump and licenses should be reviewed whenever the vocabulary database is regenerated.

Run `npm run data:enrich` to refresh the locally stored meanings. Complete meanings are split into letter-based files under `public/data/dictionary/`, so the app only loads the small portion needed for the word currently being viewed.

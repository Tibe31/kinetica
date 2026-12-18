# Kinetica

## Memoria di progetto

All’inizio di una nuova chat su Kinetica, leggi `Kinetica-memoria-di-progetto.md` nella radice della repository per recuperare il contesto. Verifica lo stato attuale del progetto prima di intervenire.

Ogni volta che Andrea chiede di committare modifiche su Kinetica, aggiorna la memoria e includila nello stesso commit delle modifiche che descrive. La regola vale anche quando la richiesta comprende il push o coinvolge più repository.

1. Controlla il diff delle modifiche da committare, inclusi i nuovi file.
2. Aggiorna la data, «Dove eravamo rimasti» e le sezioni interessate. Riporta in italiano le decisioni, le modifiche, le verifiche effettivamente svolte e le eventuali questioni aperte utili per riprendere il lavoro. Mantieni la sintesi aggiornata evitando duplicazioni. Distingui i risultati verificati dalle proposte.
3. Prima del commit, verifica con `git diff --cached -- Kinetica-memoria-di-progetto.md` che l’aggiornamento sia incluso. Dopo il commit, controlla che il file compaia in `git show --name-only HEAD`. Non creare un secondo commit solo per inserire l’hash del primo nella memoria.

Questa istruzione riguarda Kinetica. Esegui il push o modifica altre repository solo quando richiesto.

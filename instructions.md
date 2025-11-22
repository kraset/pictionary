Jag skulle vilja ha en enkel Web HTML-sides version av spelet Pictionary.
- Språket i gränssnitt och alla ord ska vara engelska.
- 2-3 lag tävlar.
- Ett lag består av 2-4 personer.
- En person i laget ska rita ett objekt=substantiv eller aktivitet=verb. De andra i laget ska gissa vad det är inom en viss tid.
- Om laget gissar rätt, så ska laget tilldelas 1 poäng. Det är sedan upp till spelarna om turen ska gå över till nästa lag eller om laget får fortsätta.
- Webbversionen är ansvarig för: 
	- håll reda på de tävlande lagen och deras poäng
	- hantera tidtagning med en timer
	- slumpa fram ett ordet som ska ritas från en JSON fil.
	- hantera vissa andra slumpmoment
- Webversionen ska INTE hantera ritandet, så ingen canvas behövs i HTML-sidan.
- Inga ord behöver matas in under spelets gång. Gissningar sker muntligt när en person ritar.



Följande ska implementeras:
- När sidan laddas, en input fråga med: hur många lag? 2-4.
- Varje lag representeras av en färg: Blue, Red, Green, Purple
- Välj tidsgräns, dropdown select: 1 min, 2 min, 3 min.
- Välj "Points to Win".
- Appen slumpar ut vilket lag som börjar.

Get-Ready-Phase:
- Appen skriver ut exempelvis: "Blue Team, prepare to draw - press button when ready!"
- Laget väljer ut en person som får titta på skärmen för att rita ett ord. Inget ord visas ännu.
- En person trycker på knappen "Ready!"

Draw-and-Guess-phase startar:
- Appen väljer ut ett slump-ord bland en lista av substantiv eller verb.
- Em timer startar med vald tidsgräns.
- På skärmen ser man då vilken typ av ord och själva ordet.
Exempel: 
"Type: Verb"
"Word: Swim"
- Personen som ska rita får berätta för sina team-medlemmar om det är substantiv eller verb.
- Personen ritar på papper utanför appen. Personerna i laget får gissa och måste gissa rätt innan tiden är ute.
- Om lagmedlemmar gissar rätt, så kan man trycka på en knapp som heter "Correct Guess!"

Tidtagning under Draw-and-Guess-phase:
- Appen ritar ut tiden med en stor och tydlig font, gärna inuti en stor cirkulär klocksymbol, där time-värdet tickar ner varje sekund: t ex: 2:00, 1:59, ...
- När det är 10 sekunder kvar ska det spelas upp ett kort tick-ljud.
- När tiden är ute så ska det skrivas ut på skärmen "Time is up!", som en pop-up-dialog, och ett tydligt pling.
- Om lagmedlemmar precis har gissat rätt i slutsekunden, så kan man fortfarande trycka på knappen "Correct Guess!".


Om "Correct Guess"-knappen trycktes på, då tilldelas det aktiva laget +1 poäng.
Om laget har nått "Points to Win", då visas en stor fin "Congratulations-skärm" med lite trevlig text, t ex "Congratulations, Blue Team, You are the Winners!"
Annars, om ingen har funnit, då ska det visas ett antal knappar:
"Same Team Continues", och efter den ska det listas en knapp för varje team: "Blue Team's Turn", "Red Team's Turn", etc.
Detta för att spelarna själva ska få avgöra om turen går över till annat lag.
När en av knapparna valts, då börjar man om i nästa Get-Ready-Phase för det valda laget.

Orden som ska slumpas fram ska komma från en JSON-fil som heter words.json och läses from samma folder in index.html filen.
{
  {nouns: ["car", "sun", "home", "guitar", ...]},
  {verbs: ["fishing", "run", "swim", "play football", ...]}
}


Jag vill nu att du skapar 
- en HTML fil till mig med denna funktion, 
- en words.json med engelska ord med ca 200 vanliga substantiv som är någorlunda rit-vänliga, och likaså 200 vanliga verb.


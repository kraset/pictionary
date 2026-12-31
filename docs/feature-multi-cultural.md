
# Feature - Multi-kulturellt
Vi ska förbättra ett spel som heter Pictionary.
Vi ska göra det multikulturellt/geografiskt när det gäller typer av ord som : Asien, Europa.
Därför: Undvik kulturellt/geografiskt bundna arter när det gäller exempelvis växter eller frukter. Så träd och gren och löv kanske ändå måste vara OK så man inte kommer in på trädspecifika arter som al, bok, lind, eftersom de inte existerar i Thailand.
När det gäller frukter: många frukter som mango, ananas, etc är välkända i Sverige, men kanske inte durian och dragonfruit. När det gäller frukter är ändå blåbär, jordgubbar, hallon och de flesta svenska frukter OK.
Spelet spelas i Sverige och tanken är också att thailändare som nu bor här och spelar spelet ska lära sig svenska, så vi kan ha lite mer svensk-betonat, dvs därför är det tillåtet med frukter/bär som blåbär.


# Lagnamn
Varje lag ska få välja namn när man startar spelet, inte bara blå röd och grön.
- Man ska få vara 4 olika lag (minns ej om det bara är 3 nuläget...). Blå, röd och grön... lila?
- Först väljer man antal lag, sedan skriver varje lag in sitt namn.
- Lagnamnen ska skrivas ut under spelets gång, t ex när det är röda lagets tur, skriv ut lagnamnet med röd färg, så använd gärna färger fortfarande av pedagogiska skäl när det gäller font i vissa fall.


# Flerspråkigt
Spelet ska visa varje ord på 3 språk: Svenska, engelska och thai. Vi behöver alltså strukturera om json filen så att varje ord visas på 3 språk. Du avgör själv en förbättrad struktur.


# Alla ritar
Varje gång det kommer ett nytt ord ska det finnas 20% chans att alla lag ritar samtidigt (EJ inbakat i ordets properties, det är en random för varje nytt ord). Skriv då också i UI:et: Alla team ritar! / Every team draws!


# Fler ord
Vi behöver lite fler ord. Det finns lite för lätta varianter som "bil". Istället för "bil", ersätt med ett antal olika sorters fordon: taxi, lastbil, personbil/bil, tåg, segelbåt, motorbåt, färja. 
- Många olika sorters frukter: äpple, kiwi, banan, ananas, etc... gärna minst 15 olika.
- Olika sorters möbler eller saker som finns i ett hus: stol, soffa, säng, spegel, skrivbord, fåtölj, trappa, hustak, golv, kniv, gaffel, sked, tallrik, skål, handduk, toalett, kök, TV, dator, TV-spel, skåp, etc... Här borde vi kunna komma upp i 30-40 ord.
- Olika yrkes-personer: polis, brandman, lärare, fiskare, byggnadsarbetare, etc... gärna några fler yrken.
- Växter och natur: gräs, gran, träd, sjö, hav, bäck, flod, berg, backe
- Övrigt, bör finnas massor med substantiv: mobil, penna, papper, suddgummi, tangentbord, högtalare... etc...
- Sporter: ... massor av olika sorters sporter, racketsporter, konståkning, hockey, bollsporter, olika friidrottssporter (borde gå att hitta minst 30 olika sporter). Det behöver inte vara så specifikt som störtlopp/slalom, men längdåkning, utförsåkning, snowboard, skidskytte bör vara separata. När vi spelar kan vi välja om vi vill vara "generösa" i bedömningen om thailändare gissar/ritar.

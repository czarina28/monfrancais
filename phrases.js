const phrases = `Je [voudrais] un café.|I’d like a coffee.
Vous [avez] une table pour deux ?|Do you have a table for two?
Je prends [aussi] un croissant.|I’ll have a croissant too.
L’addition, s’il vous [plaît].|The bill, please.
On peut payer par [carte] ?|Can we pay by card?
Une carafe [d’eau], merci.|A jug of water, thanks.
Qu’est-ce que vous [recommandez] ?|What do you recommend?
C’est pour [emporter].|It’s to go.
Je n’ai [plus] faim.|I’m no longer hungry.
Le service est [compris] ?|Is service included?
Où est la [gare] ?|Where is the station?
Je cherche la [sortie].|I’m looking for the exit.
Le train [part] à midi.|The train leaves at noon.
Il faut [changer] à Lyon.|You have to change in Lyon.
On descend [ici] ?|Do we get off here?
Tournez à [gauche].|Turn left.
Allez tout [droit].|Go straight ahead.
C’est [loin] à pied ?|Is it far on foot?
Je suis en [retard].|I’m late.
Le bus arrive dans [dix] minutes.|The bus arrives in ten minutes.
Je ne [comprends] pas.|I don’t understand.
Vous pouvez [répéter] ?|Can you repeat that?
Parlez plus [lentement], s’il vous plaît.|Please speak more slowly.
Comment ça [s’écrit] ?|How do you spell that?
Ça veut [dire] quoi ?|What does that mean?
Je parle un [peu] français.|I speak a little French.
J’ai une [question].|I have a question.
Je ne sais [pas].|I don’t know.
Vous êtes [sûr] ?|Are you sure? (to a man)
Vous pouvez [m’aider] ?|Can you help me?
Tu fais quoi [demain] ?|What are you doing tomorrow?
On se [retrouve] où ?|Where shall we meet?
Je suis [libre] ce soir.|I’m free this evening.
Ça me [va].|That works for me.
Je dois [partir].|I have to leave.
Tu viens [avec] nous ?|Are you coming with us?
On se voit [samedi].|See you on Saturday.
Je t’appelle plus [tard].|I’ll call you later.
J’arrive dans [cinq] minutes.|I’ll be there in five minutes.
À [bientôt] !|See you soon!
Ils [sont] à la maison.|They’re at home.
Elles [ont] deux chats.|They have two cats.
Il [fait] froid aujourd’hui.|It’s cold today.
J’ai [oublié] mes clés.|I forgot my keys.
Je rentre [chez] moi.|I’m going home.
Tu as bien [dormi] ?|Did you sleep well?
Il y a du [pain] ?|Is there any bread?
La porte est [ouverte].|The door is open.
Nous [habitons] à Munich.|We live in Munich.
Je travaille à [distance].|I work remotely.
Ça coûte [combien] ?|How much does that cost?
Je peux [essayer] ?|Can I try it on?
C’est trop [cher].|It’s too expensive.
Vous fermez à quelle [heure] ?|What time do you close?
Je regarde [seulement].|I’m just looking.
Vous avez la [taille] au-dessus ?|Do you have the next size up?
Je vais le [prendre].|I’ll take it.
Je n’ai pas de [monnaie].|I don’t have any change.
Je voudrais un [sac].|I’d like a bag.
Où est la [caisse] ?|Where is the checkout?`.split('\n').map((line,id)=>{
 const [marked,en]=line.split('|')
 return {id,en,fr:marked.replace(/[\[\]]/g,''),word:marked.match(/\[(.*?)\]/)[1],gap:marked.replace(/\[.*?\]/,'_____')}
})

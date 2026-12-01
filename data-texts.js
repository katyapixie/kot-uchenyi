/* Тексты для чтения, песни, задания, план. Все истории написаны для этого приложения. */

/* Дополнительные правильные глаголы: не идут в колоды, но распознаются при чтении. */
window.MORE_VERBS = [
  {inf:'olhar', ru:'смотреть (olhar para — смотреть на)'}, {inf:'entrar', ru:'входить'}, {inf:'brilhar', ru:'светиться, сиять'},
  {inf:'cheirar', ru:'пахнуть; нюхать'}, {inf:'cantar', ru:'петь'}, {inf:'passar', ru:'проходить мимо; проводить (время)'},
  {inf:'chorar', ru:'плакать'}, {inf:'acabar', ru:'заканчивать(ся)'}, {inf:'varrer', ru:'подметать'},
  {inf:'aproximar', ru:'приближать; приложить (карту)'}, {inf:'arredar', ru:'отодвигать'}, {inf:'gritar', ru:'кричать'},
  {inf:'lavar', ru:'мыть'}, {inf:'limpar', ru:'чистить, убирать'}, {inf:'mudar', ru:'менять, переезжать'},
  {inf:'usar', ru:'использовать, носить'}, {inf:'viajar', ru:'путешествовать'}, {inf:'cozinhar', ru:'готовить еду'},
  {inf:'trocar', ru:'менять, обменивать'}, {inf:'ladrar', ru:'лаять'}, {inf:'brincar', ru:'играть'}, {inf:'reservar', ru:'бронировать'},
  {inf:'virar', ru:'поворачивать'}, {inf:'tirar', ru:'убирать, снимать, вынимать'}, {inf:'demorar', ru:'длиться, задерживаться'},
  {inf:'acender', ru:'зажигать'}, {inf:'atender', ru:'отвечать (на звонок), обслуживать'}, {inf:'descer', ru:'спускаться'},
  {inf:'pingar', ru:'капать'}, {inf:'adorar', ru:'обожать'}, {inf:'contar', ru:'рассказывать; считать'}, {inf:'chover', ru:'идти (о дожде)'},
  {inf:'levantar', ru:'поднимать (levantar-se — вставать)'}, {inf:'sentar', ru:'сажать (sentar-se — садиться)'}, {inf:'deitar', ru:'класть (deitar-se — ложиться)'}
];

/* Словарик служебных и частых слов: слово → [перевод, пояснение] */
window.GLOSS = {
  'o':['определённый артикль м.р.','ставится перед существительным: o gato — (этот) кот; также «его» после глагола'],
  'a':['артикль ж.р.; предлог «к, в»','a casa — дом; vou a Lisboa — еду в Лиссабон'],
  'os':['артикль м.р. мн.ч.',''], 'as':['артикль ж.р. мн.ч.',''],
  'um':['один; неопределённый артикль м.р.',''], 'uma':['одна; неопределённый артикль ж.р.',''],
  'uns':['несколько (м.р.)',''], 'umas':['несколько (ж.р.)',''],
  'de':['из, от; (родительный падеж)','pelo de gato — кошачья шерсть'], 'em':['в, на',''],
  'do':['de + o','слияние: из / … (чего-то м.р.)'], 'da':['de + a','слияние: из / … (чего-то ж.р.)'],
  'dos':['de + os',''], 'das':['de + as',''],
  'no':['em + o','слияние: в / на (м.р.)'], 'na':['em + a','слияние: в / на (ж.р.)'],
  'nos':['em + os; или «нас»',''], 'nas':['em + as',''],
  'num':['em + um','в одном / в каком-то'], 'numa':['em + uma',''],
  'ao':['a + o','слияние: к / в (м.р.)'], 'à':['a + a','слияние: к / в (ж.р.); à noite — ночью'],
  'aos':['a + os',''], 'às':['a + as','às dez — в десять (часов)'],
  'pelo':['por + o; или «шерсть»','por + o = через, по; o pelo — шерсть'], 'pela':['por + a','через, по'],
  'dele':['de + ele = его','o olho dele — его глаз'], 'dela':['de + ela = её',''],
  'para':['для; в (направление)','para mim — для меня; olhar para — смотреть на'],
  "p'ra":['para (разговорно)','сокращение в песнях и речи'],
  'por':['через, по; за','por favor — пожалуйста'], 'com':['с',''], 'sem':['без',''], 'até':['до; даже','até ao miradouro — до смотровой площадки'],
  'e':['и',''], 'mas':['но',''], 'ou':['или',''], 'nem':['ни; даже не','nem pensar — даже не думай'], 'que':['что; который; какой','que nome! — какое имя!'],
  'porque':['потому что',''], 'quando':['когда',''], 'se':['если; себя, -ся','chama-se — зовётся'],
  'não':['не; нет',''], 'sim':['да',''], 'já':['уже; сейчас','já desço — сейчас спущусь'], 'ainda':['ещё',''],
  'só':['только',''], 'muito':['очень; много',''], 'muitas':['многие (ж.р. мн.ч.)',''], 'muitos':['многие',''], 'pouco':['мало; немного','um pouco — немного'],
  'tão':['такой, так','que cão tão giro! — какой милый пёс!'], 'mais':['больше, ещё',''], 'tudo':['всё',''], 'todo':['весь','o dia todo — весь день'],
  'toda':['вся',''], 'todas':['все (ж.р.)','todas as manhãs — каждое утро'], 'todos':['все',''],
  'aqui':['здесь',''], 'ali':['там (рядом)',''], 'lá':['там','lá dentro — там внутри'], 'dentro':['внутри',''], 'perto':['близко, рядом','perto do rio — у реки'],
  'longe':['далеко',''], 'hoje':['сегодня',''], 'ontem':['вчера',''], 'amanhã':['завтра',''], 'cedo':['рано',''], 'devagar':['медленно',''],
  'depois':['потом',''], 'também':['тоже',''], 'nunca':['никогда',''], 'sempre':['всегда',''], 'claro':['конечно; светлый',''],
  'eu':['я',''], 'tu':['ты',''], 'ele':['он',''], 'ela':['она',''], 'nós':['мы',''], 'eles':['они',''], 'elas':['они (ж.р.)',''],
  'você':['вы (на «ты» нейтрально)','в Португалии часто избегают, говорят «o senhor / a senhora» или просто глаголом'],
  'si':['вы (вежливо, после предлога)','para si — для вас; consigo — с вами'], 'consigo':['с вами; или «я могу» (conseguir)',''],
  'me':['меня, мне','assustas-me — ты меня пугаешь'], 'mim':['меня (после предлога)','para mim — для меня'], 'lhe':['ему, ей, вам',''],
  'meu':['мой',''], 'minha':['моя',''], 'tua':['твоя',''], 'teu':['твой',''], 'seu':['его; ваш',''], 'sua':['её; ваша',''],
  'este':['этот',''], 'esta':['эта',''], 'isto':['это',''], 'esse':['этот (у тебя)',''], 'isso':['это (то)',''],
  'quem':['кто',''], 'como':['как',''], 'onde':['где',''], 'quanto':['сколько',''], 'qual':['который, какой',''],
  'alguém':['кто-то',''], 'ninguém':['никто',''], 'nenhuma':['никакая','culpa nenhuma — никакой вины'], 'nada':['ничего',''],
  'ai':['ай, ох (междометие)',''], 'ora':['ну, а ну (в песне)',''], 'bom':['хороший; ну','bom dia — доброе утро'], 'boa':['хорошая',''],
  'favor':['одолжение','por favor / se faz favor — пожалуйста'], 'obrigada':['спасибо (говорит женщина)',''],
  'vez':['раз','era uma vez — жил-был; однажды'], 'era':['был(а), было (ser, Imperfeito)','Era uma vez… — Жили-были…'],
  'gato':['кот',''], 'sábio':['мудрый, учёный',''], 'preto':['чёрный',''], 'pelo':['шерсть; или por + o',''], 'comprido':['длинный',''],
  'olho':['глаз',''], 'verde':['зелёный',''], 'noite':['ночь','à noite — ночью'], 'lisboa':['Лиссабон',''], 'prédio':['многоквартирный дом',''],
  'rio':['река (Тежу)','или «смеюсь» (rir)'], 'dez':['десять',''], 'manhã':['утро','de manhã — утром'], 'manhãs':['утра','todas as manhãs — каждое утро'],
  'campainha':['дверной звонок','tocar à campainha — звонить в дверь'], 'dona':['хозяйка','a dona do gato — хозяйка кота'],
  'dia':['день',''], 'estafeta':['курьер',''], 'encomenda':['посылка',''], 'terceiro':['третий','terceiro andar — 4-й этаж по-русски'],
  'andar':['этаж; или «ходить»',''], 'esquerdo':['левый','квартира слева'], 'escadas':['лестница',''], 'caixa':['коробка; касса',''],
  'grande':['большой',''], 'cartão':['картон; карта',''], 'rua':['улица',''],
  'suba':['поднимайтесь (subir, повелительное, вежливо)','форма Conjuntivo/Imperativo: suba!'],
  'cão':['пёс, собака',''], 'bolacha':['печенье (кличка)',''], 'rafeiro':['дворняга',''], 'castanho':['коричневый, каштановый',''],
  'meigo':['ласковый',''], 'maluco':['чокнутый, сумасшедший',''], 'passeios':['прогулки','мн. число от o passeio'],
  'janela':['окно','à janela — у окна'], 'sol':['солнце','está sol — солнечно'], 'vento':['ветер',''], 'jardim':['сад, сквер',''],
  'senhora':['госпожа, женщина','вежливое обращение'], 'idosa':['пожилая',''], 'sorri':['улыбается (sorrir)',''],
  'giro':['милый, классный',''], 'fazer-lhe':['fazer + lhe — сделать ему','fazer-lhe festas — погладить его'],
  'festas':['праздники; ласки','fazer festas — гладить (животное)'], 'morde':['кусается (morder)',''],
  'chama-se':['его/её зовут (chamar-se)','местоимение se после глагола — норма в Португалии'],
  'nome':['имя',''], 'engraçado':['забавный, смешной',''], 'macho':['самец, мальчик',''], 'fêmea':['самка, девочка',''], 'anos':['годы','tem dois anos — ему два года'],
  'dois':['два',''], 'parvo':['глупый, дурацкий',''], 'sou':['я есть (ser)',''],
  'supermercado':['супермаркет',''], 'pão':['хлеб',''], 'leite':['молоко',''], 'ovos':['яйца',''], 'comida':['еда','comida para o gato — корм для кота'],
  'fila':['очередь',''], 'pequena':['маленькая',''], 'pequeno':['маленький',''], 'tarde':['день (после полудня); поздно','boa tarde — добрый день'],
  'saco':['пакет',''], 'contribuinte':['номер налогоплательщика','кассир спрашивает, вписать ли NIF в чек'],
  'doze':['двенадцать',''], 'euros':['евро',''], 'cinquenta':['пятьдесят',''], 'talão':['чек',''], 'preciso':['нужно','não é preciso — не нужно'],
  'fim':['конец','fim de semana — выходные; por fim — наконец'], 'semana':['неделя',''], 'igualmente':['и вам того же',''],
  'casa':['дом','em casa — дома'], 'porta':['дверь','à porta — у двери'], 'saber':['знать','não quer saber de — ему нет дела до'],
  'sábado':['суббота',''], 'domingo':['воскресенье','no domingo — в воскресенье'], 'café':['кофе; кафе',''], 'nove':['девять',''],
  'elétrico':['трамвай',''], 'cheio':['полный',''], 'turistas':['туристы',''], 'lugar':['место',''],
  'sé':['кафедральный собор','a Sé de Lisboa'], 'castelo':['замок',''], 'ruas':['улицы',''], 'estreitas':['узкие',''],
  'graça':['Граса (район Лиссабона)','также «изящество; шутка»'], 'pé':['нога, ступня','a pé — пешком'],
  'miradouro':['смотровая площадка',''], 'telhados':['крыши',''], 'vermelhos':['красные',''], 'pastel':['пирожное',''], 'nata':['сливки','pastel de nata'],
  'comeu-o':['съела его (comer + o)','местоимение-объект после глагола через дефис'],
  'sofá':['диван',''], 'sozinho':['один, в одиночестве',''], 'martim':['Мартин-Мониш (площадь)',''], 'moniz':['Мартин-Мониш (площадь)',''],
  'carochinha':['жучок, букашка (героиня сказки)','уменьшительное от carocha — жук'], 'varrer':['подметать',''], 'cozinha':['кухня',''],
  'moeda':['монета',''], 'ouro':['золото','de ouro — золотая'], 'fita':['лента',''], 'vermelha':['красная',''],
  'pôs-se':['встала, расположилась (pôr-se)','pôr-se à janela — встать у окна'], 'bonita':['красивая',''], 'perfeitinha':['совершенненькая','уменьшительное от perfeita'],
  'boi':['бык, вол',''], 'voz':['голос',''], 'assustas-me':['ты меня пугаешь (assustar + me)',''], 'ão':['гав (собака по-португальски)',''],
  'miau':['мяу',''], 'muuu':['муу',''], 'pensar':['думать','nem pensar — и речи быть не может'], 'comes-me':['ты меня съешь (comer + me)',''],
  'joão':['Жуан (имя)',''], 'ratão':['крыс, большой мышь','João Ratão — Жуан Мышак'], 'rato':['мышь, крыса',''], 'elegante':['элегантный',''],
  'fina':['тонкая',''], 'chi':['пи (писк мыши)',''], 'guloso':['сладкоежка, обжора',''], 'seguinte':['следующий',''],
  'sopa':['суп',''], 'caldeirão':['котёл',''], 'história':['история, сказка',''], 'culpa':['вина','não ter culpa — быть не виноватым'],
  'pau':['палка',''], 'gato-to':['gato + эхо слога','в детской песне последний слог повторяется для ритма'],
  'morreu-reu-reu':['умер (morrer) + эхо',''], 'chica-ca':['Шика (имя Francisca) + эхо',''], 'assustou-se-se':['испугалась (assustar-se) + эхо',''],
  'berro':['вопль, рёв','dar um berro — завопить'], 'deu':['дал (dar, Perfeito)','o berro que o gato deu — вопль, который издал кот'],
  'indo':['идя (ir, герундий)','indo eu — когда я шла'], 'caminho':['дорога, путь','a caminho de — по пути в'], 'viseu':['Визеу (город)',''],
  'amor':['любовь',''], 'jesus':['Иисус','ai Jesus — ох, Господи'], 'zus':['звукоподражание',''], 'trus':['звукоподражание',''], 'zás':['звукоподражание',''], 'trás':['зад','para trás — назад'],
  'arreda':['отойди (arredar, повелительное)',''],
  'idade':['возраст','que idade tem? — сколько лет?'], 'calor':['жара','está calor — жарко'], 'frio':['холод; холодный',''], 'tempo':['время; погода','quanto tempo? — сколько времени?'],
  'rossio':['Росиу (площадь в Лиссабоне)',''], 'farmácia':['аптека',''], 'português':['португальский язык; португалец',''], 'portuguesa':['португалка; португальская',''],
  'livro':['книга',''], 'sentada':['сидящая (sentar-se, причастие)','estar sentada — сидеть'], 'cansada':['уставшая','estou cansada — я устала'],
  'lado':['сторона','ao lado de — рядом с'], 'irmã':['сестра',''], 'irmão':['брат',''], 'coisa':['вещь','alguma coisa — что-нибудь'], 'água':['вода',''],
  'agora':['сейчас',''], 'bem':['хорошо',''], 'mal':['плохо',''], 'olá':['привет',''], 'adeus':['прощай, пока',''], 'desculpe':['извините',''],
  'senhor':['господин; вы (вежливо к мужчине)',''], 'menina':['девочка; девушка',''], 'menino':['мальчик',''], 'gente':['люди','a gente — мы (разговорно)'],
  'mãe':['мама',''], 'pai':['папа',''], 'amigo':['друг',''], 'amiga':['подруга',''], 'vida':['жизнь',''], 'mundo':['мир',''], 'mar':['море',''], 'céu':['небо',''],
  'ano':['год',''], 'hora':['час','que horas são? — который час?'], 'horas':['часы; время',''], 'noites':['ночи',''],
  'outra':['другая',''], 'outro':['другой',''], 'mesmo':['тот же; даже; правда','está mesmo! — точно!'], 'assim':['так',''], 'então':['тогда; итак',''],
  'sobre':['о, про; над',''], 'entre':['между',''], 'antes':['раньше, до',''], 'durante':['во время',''], 'enquanto':['пока',''], 'pois':['ну да; ведь','pois é — вот именно']
};

/* Истории: абзацы [португальский, русский] */
window.STORIES = [
  {id:'s1', title:'O gato e o estafeta', ru:'Кот и курьер', level:'A1 · Presente', paras:[
    ['Este é o Gato Sábio. É preto, tem pelo comprido e só tem um olho. O olho dele é verde e brilha à noite. O gato mora em Lisboa, num prédio perto do rio.',
     'Это Кот Учёный. Он чёрный, у него длинная шерсть и только один глаз. Его глаз зелёный и светится ночью. Кот живёт в Лиссабоне, в доме недалеко от реки.'],
    ['Às dez da manhã, alguém toca à campainha. O gato acorda e abre o olho. A dona pergunta: — Sim? Quem é?',
     'В десять утра кто-то звонит в дверь. Кот просыпается и открывает глаз. Хозяйка спрашивает: — Да? Кто там?'],
    ['— Bom dia! É o estafeta. Tenho uma encomenda para si. — Suba, por favor. É no terceiro andar, esquerdo.',
     '— Доброе утро! Это курьер. У меня для вас посылка. — Поднимайтесь, пожалуйста. Это четвёртый этаж, квартира слева.'],
    ['O estafeta sobe as escadas com uma caixa grande. — Tem de assinar aqui, se faz favor. A dona assina e diz: — Muito obrigada! Bom dia!',
     'Курьер поднимается по лестнице с большой коробкой. — Распишитесь здесь, пожалуйста. Хозяйка расписывается и говорит: — Большое спасибо! Хорошего дня!'],
    ['O gato olha para a caixa. A caixa é grande, é de cartão e cheira a rua. O gato pensa: «Esta encomenda é para mim.» Entra na caixa e fica lá dentro o dia todo.',
     'Кот смотрит на коробку. Коробка большая, картонная и пахнет улицей. Кот думает: «Эта посылка — для меня». Он залезает в коробку и сидит там весь день.']
  ]},
  {id:'s2', title:'Um passeio com o cão', ru:'Прогулка с собакой', level:'A1 · Presente', paras:[
    ['Todas as manhãs, a dona do gato passeia o cão. O cão chama-se Bolacha. É um rafeiro castanho, muito meigo e um pouco maluco.',
     'Каждое утро хозяйка кота гуляет с собакой. Собаку зовут Болаша («Печенька»). Это коричневая дворняга, очень ласковая и немного чокнутая.'],
    ['O gato não gosta de passeios. Fica à janela e olha para a rua. Hoje está sol, mas está um pouco de vento.',
     'Кот не любит прогулки. Он сидит у окна и смотрит на улицу. Сегодня солнечно, но немного ветрено.'],
    ['No jardim, uma senhora idosa olha para o cão e sorri. — Que cão tão giro! Posso fazer-lhe festas? — Pode, claro. Ele não morde.',
     'В сквере пожилая женщина смотрит на собаку и улыбается. — Какой милый пёс! Можно его погладить? — Конечно, можно. Он не кусается.'],
    ['— Como se chama? — Chama-se Bolacha. — Ai, que nome tão engraçado! É macho ou fêmea? — É macho. Tem dois anos.',
     '— Как его зовут? — Болаша. — Ой, какое забавное имя! Мальчик или девочка? — Мальчик. Ему два года.'],
    ['Da janela, o gato vê tudo. Pensa: «Bolacha? Que nome tão parvo. Eu sou um gato sábio, e ninguém me faz festas na rua.»',
     'Из окна кот видит всё. Он думает: «Печенька? Какое дурацкое имя. Я учёный кот, а меня на улице никто не гладит».']
  ]},
  {id:'s3', title:'No supermercado', ru:'В супермаркете', level:'A1 · диалог на кассе', paras:[
    ['A dona do gato está no supermercado. Compra pão, leite, ovos e comida para o gato. Na caixa, há uma fila pequena.',
     'Хозяйка кота в супермаркете. Она покупает хлеб, молоко, яйца и корм для кота. На кассе небольшая очередь.'],
    ['— Boa tarde! Precisa de saco? — Sim, um saco, por favor. — Contribuinte? — Não, obrigada.',
     '— Добрый день! Пакет нужен? — Да, один пакет, пожалуйста. — Номер налогоплательщика? — Нет, спасибо.'],
    ['— São doze euros e cinquenta. Paga com cartão? — Sim, com cartão. — Pode aproximar. Quer o talão? — Não, não é preciso.',
     '— С вас двенадцать евро пятьдесят. Картой? — Да, картой. — Прикладывайте. Чек нужен? — Нет, не нужно.'],
    ['— Obrigada, bom fim de semana! — Igualmente! Em casa, o gato espera à porta. Não quer saber do pão nem do leite. Só quer a comida dele.',
     '— Спасибо, хороших выходных! — И вам! Дома кот ждёт у двери. Ему нет дела ни до хлеба, ни до молока. Ему нужен только его корм.']
  ]},
  {id:'s4', title:'Ontem, no elétrico 28', ru:'Вчера, в 28-м трамвае', level:'A2 · Pretérito Perfeito', paras:[
    ['Ontem foi sábado. A dona do gato acordou cedo, tomou um café e saiu de casa às nove.',
     'Вчера была суббота. Хозяйка кота проснулась рано, выпила кофе и вышла из дома в девять.'],
    ['Apanhou o elétrico 28 no Martim Moniz. O elétrico estava cheio de turistas, mas ela encontrou um lugar à janela.',
     'Она села на 28-й трамвай на Мартин-Мониш. Трамвай был полон туристов, но она нашла место у окна.'],
    ['Viu a Sé, o Castelo e muitas ruas estreitas. Na Graça, saiu do elétrico e foi a pé até ao miradouro.',
     'Она увидела собор Се, замок и много узких улочек. В Грасе вышла из трамвая и пошла пешком до смотровой площадки.'],
    ['Do miradouro, viu o rio e os telhados vermelhos de Lisboa. Comprou um pastel de nata e comeu-o devagar.',
     'Со смотровой площадки она увидела реку и красные крыши Лиссабона. Купила паштел-де-ната и медленно его съела.'],
    ['À tarde, voltou para casa. O gato estava a dormir no sofá. Abriu o olho, olhou para ela e pensou: «Onde estiveste? Eu fiquei aqui sozinho o dia todo!»',
     'Днём она вернулась домой. Кот спал на диване. Он открыл глаз, посмотрел на неё и подумал: «Где ты была? Я весь день сидел тут один!»']
  ]},
  {id:'s5', title:'A Carochinha', ru:'Сказка о Букашке', level:'A2 · сказка: Imperfeito + Perfeito', tale:true, paras:[
    ['Era uma vez uma carochinha que vivia numa casa pequena. Um dia, estava a varrer a cozinha e encontrou uma moeda de ouro.',
     'Жила-была букашка в маленьком домике. Однажды она подметала кухню и нашла золотую монету.'],
    ['— Que vou fazer com esta moeda? — pensou ela. Comprou uma fita vermelha, pôs-se à janela e cantou: — Quem quer casar com a Carochinha, que é bonita e perfeitinha?',
     '— Что же мне делать с этой монетой? — подумала она. Купила красную ленту, села у окна и запела: — Кто хочет жениться на Букашке, красивой и ладненькой?'],
    ['Passou um boi. — Quero eu! — disse o boi. — Como é a tua voz? — Muuu! — Ai, não, que me assustas!',
     'Мимо шёл бык. — Я хочу! — сказал бык. — А какой у тебя голос? — Муу! — Ой, нет, ты меня пугаешь!'],
    ['Passou um cão: — Ão, ão! — Não, que me assustas! Passou um gato preto: — Miau! — Um gato? Nem pensar, que me comes!',
     'Мимо шёл пёс: — Гав-гав! — Нет, ты меня пугаешь! Мимо шёл чёрный кот: — Мяу! — Кот? И речи быть не может, ты меня съешь!'],
    ['Por fim, passou o João Ratão, um rato muito elegante. — Quero eu! E a voz dele era fina: — Chi, chi, chi. A Carochinha gostou e casaram no domingo.',
     'Наконец мимо шёл Жуан Мышак, очень элегантный мышонок. — Я хочу! И голос у него был тонкий: — Пи-пи-пи. Букашке понравилось, и в воскресенье они поженились.'],
    ['Mas o João Ratão era guloso. No dia seguinte, foi à cozinha cheirar a sopa, caiu no caldeirão e a Carochinha chorou muito. E o gato? O gato diz que não teve culpa nenhuma.',
     'Но Жуан Мышак был сладкоежкой. На следующий день он пошёл на кухню понюхать суп, упал в котёл, и Букашка долго плакала. А кот? Кот говорит, что он тут совершенно ни при чём.']
  ]}
];

/* Народные песни (общественное достояние): строки [португальский, русский] */
window.SONGS = [
  {id:'g1', title:'Atirei o pau ao gato', ru:'Бросил я палку в кота', about:'Детская песенка, которую знает вся Португалия. Последние слоги повторяются эхом — так её и поют. Кот, к счастью, выжил.', lines:[
    ['Atirei o pau ao gato-to','Я бросил палку в кота'],
    ['Mas o gato-to','Но кот'],
    ['Não morreu-reu-reu','Не умер'],
    ['Dona Chica-ca','Донья Шика'],
    ['Assustou-se-se','Испугалась'],
    ['Com o berro, com o berro que o gato deu','От вопля, от вопля, что издал кот'],
    ['Miau!','Мяу!']
  ]},
  {id:'g2', title:'Indo eu, indo eu', ru:'Шла я, шла', about:'Народная песня из региона Бейра. Шла девушка в Визеу и встретила любовь. Вторая половина — звукоподражание для танца.', lines:[
    ['Indo eu, indo eu','Шла я, шла я'],
    ['A caminho de Viseu','По дороге в Визеу'],
    ['Encontrei o meu amor','Встретила свою любовь'],
    ['Ai Jesus, que lá vou eu','Ох, Господи, вот иду я'],
    ['Ora zus, trus, trus','Ну-ка, зус-трус-трус'],
    ['Ora zás, trás, trás','Ну-ка, зас-трас-трас'],
    ['Ora chega, chega, chega','А ну, подходи, подходи'],
    ["Ora arreda lá p'ra trás",'А ну, отойди-ка назад']
  ]}
];

/* Что послушать: тексты не приводим, только тему и слова, которые стоит поймать на слух */
window.LISTEN = [
  {who:'Amália Rodrigues', song:'Uma Casa Portuguesa', about:'Классика фаду о простом португальском доме и гостеприимстве.', words:'a casa — дом · o pão — хлеб · o vinho — вино · a mesa — стол'},
  {who:'Amália Rodrigues', song:'Barco Negro', about:'Женщина ждёт любимого с моря.', words:'o barco — лодка · o mar — море · a praia — пляж · a saudade — тоска'},
  {who:'António Zambujo', song:'Pica do 7', about:'Песня про контролёра в лиссабонском трамвае. Очень городская.', words:'o elétrico — трамвай · o bilhete — билет · o pica — контролёр'},
  {who:'Salvador Sobral', song:'Amar pelos Dois', about:'Победитель Евровидения 2017. Медленно и чётко — удобно для уха.', words:'amar — любить · o coração — сердце · voltar — вернуться'},
  {who:'Mariza', song:'Ó Gente da Minha Terra', about:'Фаду о людях своей земли и о тоске.', words:'a gente — люди, мы · a terra — земля, родина · a tristeza — грусть'},
  {who:'Ana Moura', song:'Desfado', about:'Современное фаду с иронией: «не-фаду».', words:'o fado — судьба, фаду · a alegria — радость · cantar — петь'}
];

/* Задание дня — для настоящих разговоров в Лиссабоне */
window.MISSIONS = [
  {title:'Пастелария', task:'Закажи кофе и паштел сама, без английского.', phrases:[['Uma bica e um pastel de nata, se faz favor.','Эспрессо и паштел, пожалуйста.'],['É para comer aqui.','Я здесь поем.']]},
  {title:'Касса без паники', task:'Ответь кассиру на два стандартных вопроса.', phrases:[['Não, obrigada, tenho saco.','Нет, спасибо, у меня есть пакет.'],['Contribuinte? — Não, obrigada.','Номер налогоплательщика? — Нет, спасибо.']]},
  {title:'Чужая собака', task:'На прогулке спроси хозяина собаки о его питомце.', phrases:[['Como se chama?','Как его зовут?'],['Que idade tem?','Сколько ему лет?'],['Que cão tão giro!','Какой милый пёс!']]},
  {title:'Погода с соседом', task:'Скажи соседу пару слов о погоде.', phrases:[['Está calor hoje, não está?','Сегодня жарко, правда?'],['Parece que vai chover.','Похоже, пойдёт дождь.']]},
  {title:'Автобус', task:'Спроси водителя или человека на остановке, туда ли идёт автобус.', phrases:[['Desculpe, este autocarro vai para o Rossio?','Простите, этот автобус идёт до Росиу?']]},
  {title:'Булочная', task:'Купи хлеб вежливой формой queria.', phrases:[['Queria dois pães, por favor.','Мне бы два хлеба, пожалуйста.'],['Quanto é?','Сколько с меня?']]},
  {title:'Счёт в кафе', task:'Попроси счёт и спроси про оплату картой.', phrases:[['A conta, se faz favor.','Счёт, пожалуйста.'],['Posso pagar com cartão?','Можно картой?']]},
  {title:'Домофон', task:'Когда придёт курьер, ответь ему по-португальски.', phrases:[['Suba, por favor.','Поднимайтесь, пожалуйста.'],['Já desço!','Сейчас спущусь!'],['Pode deixar à porta.','Оставьте у двери.']]},
  {title:'Дорога', task:'Спроси у прохожего, где что-нибудь находится, даже если знаешь.', phrases:[['Desculpe, onde fica a farmácia?','Извините, где аптека?'],['É longe?','Это далеко?']]},
  {title:'Признание', task:'Скажи кому-нибудь, что учишь язык, и попроси говорить медленнее.', phrases:[['Estou a aprender português.','Я учу португальский.'],['Pode falar mais devagar?','Можете говорить медленнее?']]},
  {title:'Вчерашний день', task:'Расскажи репетитору или другу три вещи, которые ты сделала вчера.', phrases:[['Ontem fui ao supermercado.','Вчера я ходила в супермаркет.'],['Passeei o cão e li um livro.','Я гуляла с собакой и читала книгу.']]},
  {title:'Мастер', task:'Спроси мастера или курьера, сколько это займёт.', phrases:[['Quanto tempo demora?','Сколько времени займёт?'],['Quando pode vir?','Когда вы можете прийти?']]}
];

/* План обучения: этапы, а не жёсткий календарь */
window.PLAN = [
  {wk:'Недели 1–3', title:'Выживание и настоящее время', grammar:['Presente правильных глаголов на -ar, -er, -ir','ser и estar; ter, ir, fazer','Артикли и слияния: no, na, do, da, ao, à','Числа и цены: doze euros e cinquenta'],
    topics:'Магазин и рынок, кафе, приветствия', goal:'Купить, заказать, поздороваться и сказать «não percebi, pode repetir?»', open:['lessons','fuse','slA','f0','f1','f2','pr1','pr3','b3','b6','b8','irr','reg','loja','cafe']},
  {wk:'Недели 4–6', title:'Неправильные глаголы и «прямо сейчас»', grammar:['Presente неправильных: poder, querer, saber, vir, dar, pôr, trazer…','estar a + инфинитив: estou a ler','ir + инфинитив: vou comprar','ter de + инфинитив: tenho de sair'],
    topics:'Курьеры и мастера, прогулка с собакой', goal:'Справиться с доставкой, мастером и разговором о собаке', open:['phrases','f3','f12','f6','pr2','pr4','pr9','b1','b5','casa','cao','s1','s2']},
  {wk:'Недели 7–10', title:'Pretérito Perfeito — что я сделала', grammar:['Perfeito правильных: comprei, comi, abri','В европейском португальском: falamos ≠ falámos','Perfeito неправильных: fui, fiz, tive, estive, disse, vi','Слова времени: ontem, na semana passada, há dois dias'],
    topics:'Транспорт и путешествия', goal:'Рассказать, как прошёл вчерашний день', open:['f7','f9','sl12','b2','b7','pr6','viagem','s4','drill']},
  {wk:'Недели 11–14', title:'Imperfeito — как было и что бывало', grammar:['Imperfeito: era, tinha, estava, morava','Perfeito или Imperfeito: событие или фон','Вежливость: queria um café','Местоимения после глагола: chamo-me, dá-me, comeu-o'],
    topics:'Сказки и истории', goal:'Понимать сказку и пересказать её своими словами', open:['f11','f13','slB','slC','s5','songs','bk-menina']},
  {wk:'Дальше', title:'Настоящие книги', grammar:['Imperativo: siga, vire, espere','Futuro и Condicional (vou ver → verei, gostaria)','Particípio и tenho feito','Conjuntivo — уже на уровне B1'],
    topics:'«O Principezinho» и «A Menina do Mar», потом «Алиса» и «Гарри Поттер» — небольшими отрывками через «Мой текст»', goal:'Читать по странице в день и разбирать незнакомое', open:['f17','sl14','books','bk-principe','br','mytext','words']}
];

/* Фразы кота в облачке */
window.BUBBLES = [
  ['Olá! Toca em mim.','Привет! Нажми на меня.'],
  ['Miau quer dizer «olá».','«Мяу» значит «привет».'],
  ['Hoje aprendemos verbos?','Сегодня учим глаголы?'],
  ['Pois é!','Вот именно!'],
  ['Se calhar vai chover.','Может, пойдёт дождь.'],
  ['Um pastel de nata?','Паштел-де-ната?'],
  ['Estou com fome…','Я голодный…'],
  ['Era uma vez…','Жили-были…']
];

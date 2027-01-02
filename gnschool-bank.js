// The big question bank. Three levels per class: easy, medium, hard. The first choice is always the key.
// Add new lines only at the end of a level: the TV remembers which ones were already played by their text.
const geo=[`Which city is the capital of the North Governorate?|Tripoli|Batroun|Halba|Zgharta|Tripoli is Lebanon’s second city.
Which city is the capital of the Bekaa Governorate?|Zahlé|Baalbek|Hermel|Chtaura|Zahlé, the bride of the Bekaa.
Which city is the capital of the South Governorate?|Sidon|Tyre|Nabatieh|Jezzine|Sidon, or Saida, heads the South.
What is the area of Lebanon?|10,452 km²|14,052 km²|8,452 km²|20,770 km²|The famous number: 10,452.
How many governorates does Lebanon have?|Nine|Five|Seven|Twelve|Keserwan-Jbeil became the ninth in 2017.
Which country borders Lebanon to the north and east?|Syria|Turkey|Jordan|Iraq|Syria wraps around both sides.
What is the longest river that flows only inside Lebanon?|Litani|Orontes|Damour|Beirut River|About 170 km, all of it Lebanese.
Where is the sea castle built by the Crusaders?|Sidon|Jounieh|Batroun|Tripoli|It sits on a small island off Sidon.
Where is the Temple of Bacchus?|Baalbek|Anjar|Byblos|Tyre|One of the best preserved Roman temples in the world.
Where are the Pigeon Rocks?|Raouché, Beirut|Jbeil|Enfeh|Naqoura|The postcard of Beirut.
Which bay do you see from Harissa?|Jounieh|Saint George|Chekka|Akkar|The cable car goes up from Jounieh.
Which town is closest to the Cedars of God?|Bsharri|Zahlé|Aley|Jezzine|Gibran’s hometown sits just below them.
Which of these cities is the farthest south?|Tyre|Sidon|Beirut|Byblos|After Tyre comes Naqoura and the border.
Which river runs past the restaurants of Zahlé?|Berdawni|Ibrahim|Awali|Kadisha|Best followed by a long lunch.
Which region is famous for Ksara and Kefraya wine?|The Bekaa|Akkar|Keserwan|The Chouf|Sun by day, cool by night.
Jeita Grotto is in the valley of which river?|Nahr el-Kalb|Litani|Damour|Hasbani|The water comes out near the Dog River.
Which is the largest ocean?|Pacific|Atlantic|Indian|Arctic|It covers about a third of the planet.
Which is the largest country by area?|Russia|Canada|China|United States|It spans eleven time zones.
What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth|Built as a compromise between Sydney and Melbourne.
What is the capital of Canada?|Ottawa|Toronto|Montreal|Vancouver|In Ontario, on the Quebec border.
What is the capital of Turkey?|Ankara|Istanbul|Izmir|Antalya|The capital since 1923.
What is the capital of Brazil?|Brasília|Rio de Janeiro|São Paulo|Salvador|A planned city that opened in 1960.
What is the capital of Morocco?|Rabat|Casablanca|Marrakesh|Fez|Casablanca is bigger, but Rabat is the capital.
Everest stands on the border of which two countries?|Nepal and China|India and Nepal|China and India|Bhutan and China|The line crosses the summit.
Which is the largest hot desert?|Sahara|Gobi|Arabian|Kalahari|Roughly the size of China.
Which city lies on two continents?|Istanbul|Cairo|Athens|Dubai|The Bosporus splits Europe and Asia.
Which is the smallest country in the world?|Vatican City|Monaco|Malta|San Marino|Less than half a square kilometre.
Which river flows through Paris?|Seine|Loire|Rhône|Thames|It loops through the city.
What is the capital of Cyprus?|Nicosia|Limassol|Larnaca|Paphos|The last divided capital in Europe.
What is the imaginary line at latitude 0?|The Equator|The Tropic of Cancer|The Prime Meridian|The Arctic Circle|It splits the Earth into two halves.
What is the capital of Jordan?|Amman|Aqaba|Petra|Irbid|Once called Philadelphia.
In which country is Machu Picchu?|Peru|Mexico|Chile|Colombia|An Inca city in the Andes.
In which country is the Great Barrier Reef?|Australia|Indonesia|Philippines|Fiji|Off the coast of Queensland.
Which country looks like a boot?|Italy|Greece|Portugal|Croatia|It is kicking Sicily.
What is the capital of Egypt?|Cairo|Alexandria|Giza|Luxor|The biggest city in the Arab world.
Which ocean is between Europe and America?|Atlantic|Pacific|Indian|Arctic|About 5,500 km from Paris to New York.
Which country has the most people?|India|China|United States|Indonesia|India passed China in 2023.
What is the capital of Greece?|Athens|Thessaloniki|Sparta|Heraklion|Named after Athena.`,
`Which is Lebanon’s newest governorate?|Keserwan-Jbeil|Akkar|Nabatieh|Baalbek-Hermel|Created by law in September 2017.
What is the capital of the Akkar Governorate?|Halba|Qoubaiyat|Minieh|Bebnine|Akkar is one single district.
What is the capital of the Mount Lebanon Governorate?|Baabda|Aley|Jounieh|Deir el-Qamar|The presidential palace is there too.
How high is Qornet es Sawda?|About 3,088 m|About 2,814 m|About 3,488 m|About 2,488 m|The highest point in the Levant.
Which Lebanese UNESCO site is an Umayyad city?|Anjar|Byblos|Tyre|Baalbek|Founded in the early 8th century.
Which city has a fairground designed by Oscar Niemeyer?|Tripoli|Beirut|Jounieh|Zahlé|It joined the UNESCO list in 2023.
What was the ancient name of Nahr Ibrahim?|Adonis|Lycus|Leontes|Magoras|The myth says it ran red with his blood.
What was the ancient name of Nahr el-Kalb?|Lycus|Adonis|Eleutherus|Leontes|Lykos means wolf in Greek.
Which river crosses Tripoli?|Abou Ali|Damour|Awali|Ibrahim|It is the Kadisha with a new name.
Which river marks Lebanon’s northern border?|Nahr el-Kabir|Nahr el-Bared|Orontes|Nahr el-Jaouz|The name means the great river.
Mount Hermon belongs to which range?|Anti-Lebanon|Mount Lebanon|Taurus|Zagros|Jabal el-Sheikh closes the range in the south.
When was the dam that made Lake Qaraoun completed?|1959|1943|1975|1920|The lake did not exist before it.
Which valley joined the UNESCO list with the Cedars in 1998?|Qadisha|Lamartine|Nahr Ibrahim|Bisri|The Holy Valley.
Which strait separates Spain from Morocco?|Gibraltar|Messina|Dover|Hormuz|Only 14 km at its narrowest.
What is the capital of New Zealand?|Wellington|Auckland|Christchurch|Hamilton|The windiest capital in the world.
What is the capital of Switzerland?|Bern|Zurich|Geneva|Basel|The federal city.
What is the deepest lake in the world?|Baikal|Tanganyika|Superior|Caspian|Over 1,600 metres deep, in Siberia.
Which country covers the most time zones, counting its territories?|France|Russia|United States|United Kingdom|Twelve, thanks to islands everywhere.
What is the largest island in the world?|Greenland|New Guinea|Borneo|Madagascar|Australia counts as a continent.
What is the longest mountain range on land?|Andes|Himalayas|Rockies|Alps|About 7,000 km.
Lake Titicaca is shared by Bolivia and which country?|Peru|Chile|Ecuador|Argentina|At about 3,800 metres.
Which of these countries has no coast?|Paraguay|Uruguay|Ecuador|Guyana|Paraguay is landlocked.
Into which sea does the Danube flow?|Black Sea|Adriatic|Baltic|Aegean|Through a delta in Romania and Ukraine.
Mesopotamia is the land between the Euphrates and which river?|Tigris|Nile|Jordan|Indus|The name means between rivers.
What is the lowest place on dry land?|The Dead Sea shore|Death Valley|Lake Assal|The Caspian shore|More than 430 metres below sea level.
Which waters does the Suez Canal connect?|Mediterranean and Red Sea|Black and Red Sea|Red Sea and Gulf|Atlantic and Mediterranean|Opened in 1869.
From which lake does the Blue Nile flow?|Lake Tana|Lake Victoria|Lake Chad|Lake Turkana|It begins in Ethiopia.
In which country is most of the Atacama Desert?|Chile|Mexico|Namibia|Spain|The driest non-polar desert.
Which hot, dusty wind reaches Lebanon in spring?|Khamsin|Mistral|Sirocco|Monsoon|It brings the desert to your balcony.
What is the capital of Kazakhstan?|Astana|Almaty|Tashkent|Bishkek|It was called Nur-Sultan for a few years.
Which sea has no coastline?|Sargasso Sea|Coral Sea|Aral Sea|Ross Sea|Ocean currents are its borders.
What is the capital of Myanmar?|Naypyidaw|Yangon|Mandalay|Bago|It replaced Yangon in the 2000s.`,
`Which country is landlocked by countries that are also landlocked?|Uzbekistan|Mongolia|Bolivia|Switzerland|Only Liechtenstein shares this record.
Which river crosses the Equator twice?|Congo|Amazon|Nile|Niger|It makes a huge curve north.
What is the capital of Burkina Faso?|Ouagadougou|Bamako|Niamey|Lomé|Ouaga, for friends.
What is the capital of Bhutan?|Thimphu|Kathmandu|Paro|Dhaka|A capital without traffic lights.
Which of these cities is the farthest north?|Paris|New York|Beijing|Toronto|Paris is near 49° N.
In winter, when it is noon in Beirut, what time is it in New York?|5 in the morning|7 in the morning|3 in the morning|7 in the evening|UTC+2 against UTC−5.
The Earth turns 360° a day. How many degrees is that per hour?|15°|24°|12°|30°|360 divided by 24.
At about which latitude is the Tropic of Cancer?|23.4° N|0°|45° N|66.6° N|The sun is overhead there in June.
Which two countries share the longest border?|Canada and the United States|Russia and Kazakhstan|Argentina and Chile|China and Mongolia|Almost 8,900 km.
Which country has the most islands?|Sweden|Indonesia|Philippines|Greece|Over 200,000, most of them empty.
Why is the Orontes called Al-Assi, the rebel?|It flows north, unlike the others|It floods every year|It disappears in summer|It has no source|Its neighbours run south or west.
In which ocean is the Mariana Trench?|Pacific|Indian|Atlantic|Southern|Almost 11 km deep.
Which African country was never a European colony, apart from a short Italian occupation?|Ethiopia|Ghana|Kenya|Angola|Italy occupied it from 1936 to 1941.
Which is the only country that borders both the Caspian Sea and the Gulf?|Iran|Iraq|Azerbaijan|Turkmenistan|North coast and south coast.`]
const hist=[`في أيّ يوم يحتفل لبنان بعيد الاستقلال؟|٢٢ تشرين الثاني|١ أيلول|٢٣ أيار|٦ أيار|في هذا اليوم من سنة ١٩٤٣ أُطلق سراح المعتقلين.
أين اعتُقل رجال الاستقلال سنة ١٩٤٣؟|قلعة راشيا|قلعة بعلبك|قلعة صيدا|قصر الصنوبر|تُعرف اليوم بقلعة الاستقلال.
من كان أوّل رئيس للجمهورية بعد الاستقلال؟|بشارة الخوري|كميل شمعون|فؤاد شهاب|إميل إده|انتُخب في ٢١ أيلول ١٩٤٣.
من كان رئيس الحكومة في معركة الاستقلال؟|رياض الصلح|صائب سلام|رشيد كرامي|عبدالله اليافي|شريك بشارة الخوري في الميثاق الوطني.
أيّ دولة انتُدبت على لبنان بعد الحرب العالمية الأولى؟|فرنسا|بريطانيا|إيطاليا|روسيا|استمرّ الانتداب من ١٩٢٠ حتى ١٩٤٣.
أيّ إمبراطورية حكمت لبنان قبل الحرب العالمية الأولى؟|العثمانية|الفارسية|النمساوية|البريطانية|دام الحكم العثماني نحو أربعة قرون.
أيّ شعب قديم سكن صور وصيدا وجبيل؟|الفينيقيون|الفراعنة|الإغريق|الرومان|كانوا بحّارة وتجّارًا.
ماذا نشر الفينيقيون في العالم القديم؟|الأبجدية|الورق|البارود|الطباعة|منها تطوّرت الأبجدية اليونانية.
أيّ صباغ اشتهرت به مدينة صور؟|الأرجوان|النيلة|الزعفران|الحنّاء|كان يُستخرج من صدف الموركس.
أيّ شجرة تتوسّط العلم اللبناني؟|الأرزة|الزيتونة|الصنوبرة|السنديانة|أُقرّ العلم في ٧ كانون الأول ١٩٤٣.
ما مطلع النشيد الوطني اللبناني؟|كلّنا للوطن|موطني|بلادي بلادي|حماة الديار|كلماته لرشيد نخلة.
من بنى قصر بيت الدين؟|الأمير بشير الثاني|فخر الدين الثاني|داود باشا|يوسف الشهابي|استغرق بناؤه سنوات طويلة في مطلع القرن التاسع عشر.
في أيّ مدينة معبد باخوس؟|بعلبك|جبيل|صور|عنجر|من أجمل المعابد الرومانية الباقية.
متى بدأت الحرب اللبنانية؟|١٩٧٥|١٩٥٨|١٩٨٢|١٩٦٧|في ١٣ نيسان ١٩٧٥.
أيّ اتفاق وضع أسس إنهاء الحرب اللبنانية؟|اتفاق الطائف|اتفاق القاهرة|اتفاق الدوحة|اتفاق باريس|أُقرّ سنة ١٩٨٩.
متى جرى جلاء الجيوش الأجنبية عن لبنان بعد الاستقلال؟|١٩٤٦|١٩٤٣|١٩٥٢|١٩٣٦|اكتمل الجلاء في نهاية تلك السنة.
أيّ رئيس خلف بشارة الخوري سنة ١٩٥٢؟|كميل شمعون|فؤاد شهاب|شارل حلو|سليمان فرنجية|انتُخب في ٢٣ أيلول ١٩٥٢.
من كان أوّل قائد للجيش اللبناني؟|فؤاد شهاب|إميل لحود|إميل بستاني|جان قهوجي|صار رئيسًا للجمهورية سنة ١٩٥٨.
متى يحتفل لبنان بعيد الجيش؟|١ آب|٢٢ تشرين الثاني|١ أيار|٦ أيار|ذكرى انتقال إمرة الجيش سنة ١٩٤٥.
ماذا يُخلّد السادس من أيار في لبنان؟|ذكرى الشهداء|الاستقلال|الجلاء|إعلان الدستور|أُعدم الشهداء في بيروت سنة ١٩١٦.
من هو الحاكم العثماني الملقّب بالسفّاح؟|جمال باشا|داود باشا|أنور باشا|رستم باشا|ارتبط اسمه بإعدامات ١٩١٥ و١٩١٦.
ما الاسم الحالي لساحة البرج في بيروت؟|ساحة الشهداء|ساحة النجمة|ساحة رياض الصلح|ساحة ساسين|سُمّيت تكريمًا لشهداء ١٩١٦.
من كتب كتاب النبي؟|جبران خليل جبران|ميخائيل نعيمة|أمين الريحاني|مارون عبود|صدر بالإنكليزية سنة ١٩٢٣.
أين وُلد جبران خليل جبران؟|بشرّي|زحلة|بسكنتا|إهدن|وفيها متحفه وضريحه.
أيّ مدينة لبنانية حاصرها الإسكندر الكبير؟|صور|طرابلس|بيروت|بعلبك|دام الحصار نحو سبعة أشهر سنة ٣٣٢ قبل الميلاد.
ما الاسم القديم لمدينة جبيل؟|بيبلوس|بيريت|هليوبوليس|تيروس|ارتبط اسمها بتجارة ورق البردي.
ما الاسم القديم لبعلبك؟|هليوبوليس|بيبلوس|ليونتوبوليس|بالميرا|أي مدينة الشمس.
بمَ اشتهرت بيروت في العهد الروماني؟|مدرسة الحقوق|صناعة السفن|مناجم الذهب|سباق الخيل|لُقّبت بأمّ الشرائع.
من بنى مدينة عنجر؟|الأمويون|الرومان|الصليبيون|المماليك|تعود إلى مطلع القرن الثامن.
متى انضمّ لبنان إلى الأمم المتحدة؟|١٩٤٥|١٩٤٣|١٩٥٠|١٩٣٩|وهو من الأعضاء المؤسسين.
متى تأسست الجامعة الأميركية في بيروت؟|١٨٦٦|١٨٧٥|١٩٢٠|١٩٤٣|كان اسمها الكلية السورية الإنجيلية.
من أسّس جامعة القديس يوسف في بيروت؟|الآباء اليسوعيون|الفرنسيسكان|الإنجيليون الأميركيون|المتصرفية|أُسّست سنة ١٨٧٥.
أيّ عملة يستعملها لبنان؟|الليرة|الدينار|الدرهم|الريال|على الورق على الأقلّ.
من بنى قلعة البحر في صيدا؟|الصليبيون|العثمانيون|الفينيقيون|الفرنسيون|شُيّدت في القرن الثالث عشر.
في أيّ قرية عُقدت عاميّة سنة ١٨٢٠ الشهيرة؟|أنطلياس|عين دارة|عنجر|بكفيا|ثورة على ضرائب الأمير بشير.
أيّ أمير معني وسّع الإمارة وتحالف مع توسكانا؟|فخر الدين الثاني|بشير الأول|حيدر الشهابي|ملحم المعني|أقام في توسكانا خمس سنوات.
أين كانت عاصمة الإمارة أيّام فخر الدين؟|دير القمر|بيت الدين|زحلة|جزين|بلدة الأمراء في الشوف.
من حكم جبل لبنان بعد المعنيين؟|الشهابيون|العسّافيون|البحتريون|السيفيون|منذ سنة ١٦٩٧.`,
`متى أُنشئ نظام المتصرفية في جبل لبنان؟|١٨٦١|١٨٤٣|١٩٢٠|١٨٣١|بعد أحداث ١٨٦٠.
من كان أوّل متصرّف على جبل لبنان؟|داود باشا|رستم باشا|واصا باشا|مظفّر باشا|كان أرمنيًّا من إسطنبول.
متى طُبّق نظام القائمقاميتين؟|١٨٤٣|١٨٦١|١٨٢٠|١٩١٤|دام حتى سنة ١٨٦١.
ماذا كان شرط تعيين المتصرّف؟|عثماني مسيحي من غير اللبنانيين|أمير من آل شهاب|ضابط فرنسي|نائب منتخب|يعيّنه السلطان بموافقة الدول الأوروبية.
ما الذي قضى على نحو ثلث سكان جبل لبنان في الحرب العالمية الأولى؟|المجاعة والأوبئة|الزلازل|الفيضانات|الهجرة وحدها|الحصار والجراد فاقما الكارثة.
في أيّ سنة اجتاح الجراد لبنان خلال الحرب الأولى؟|١٩١٥|١٩١٨|١٩٢٠|١٩٠٥|أكل الأخضر واليابس.
أيّ اتفاق سرّي قسّم المنطقة بين فرنسا وبريطانيا سنة ١٩١٦؟|سايكس بيكو|سان ريمو|فرساي|لوزان|على اسم دبلوماسيين اثنين.
أيّ مؤتمر أقرّ الانتداب الفرنسي سنة ١٩٢٠؟|سان ريمو|يالطا|برلين|فيينا|عُقد في إيطاليا في نيسان.
من كان أوّل رئيس للجمهورية اللبنانية سنة ١٩٢٦؟|شارل دباس|إميل إده|بشارة الخوري|حبيب باشا السعد|في ظلّ الانتداب.
متى عُدّل الدستور لإلغاء مواد الانتداب؟|٨ تشرين الثاني ١٩٤٣|٢٣ أيار ١٩٢٦|١ أيلول ١٩٢٠|٢١ أيلول ١٩٤٣|فردّ الفرنسيون باعتقال الرئيس والحكومة.
أين تألّفت حكومة موقّتة خلال اعتقال رجال الاستقلال؟|بشامون|راشيا|بعبدا|عاليه|رُفع فيها العلم ودافع عنها الأهالي.
من ترأّس حكومة بشامون؟|حبيب أبو شهلا|رياض الصلح|كميل شمعون|سليم تقلا|ومعه الأمير مجيد أرسلان.
أيّ جنرال فرنسي أعلن استقلال لبنان سنة ١٩٤١؟|كاترو|غورو|ويغان|ديغول|باسم قوات فرنسا الحرة.
ما الميثاق الوطني لسنة ١٩٤٣؟|اتفاق غير مكتوب على العيش المشترك|دستور جديد|معاهدة مع فرنسا|قانون انتخاب|بين بشارة الخوري ورياض الصلح.
كيف انتهى عهد بشارة الخوري؟|بالاستقالة سنة ١٩٥٢|بالاغتيال|بانقلاب عسكري|بانتهاء ولايته الأولى|بعد إضراب عام.
أيّ رئيس أنشأ مصرف لبنان ومؤسسات حديثة كثيرة؟|فؤاد شهاب|كميل شمعون|شارل حلو|بشارة الخوري|عُرف نهجه بالشهابية.
متى بدأ مصرف لبنان عمله؟|١٩٦٤|١٩٤٣|١٩٧٥|١٩٥٢|بعد إقرار قانون النقد والتسليف.
أيّ مصرف كبير انهار في بيروت سنة ١٩٦٦؟|إنترا|سوسيتيه جنرال|عودة|بيبلوس|هزّ الاقتصاد كلّه.
أيّ مغارة أو قلعة لجأ إليها فخر الدين قبل القبض عليه سنة ١٦٣٣؟|قلعة نيحا|قلعة المسيلحة|قلعة صيدا البحرية|قلعة طرابلس|تُعرف بشقيف تيرون، ولجأ بعدها إلى مغارة جزين.
أيّ معركة ربحها فخر الدين سنة ١٦٢٣؟|عنجر|عين دارة|المالكية|مرج دابق|أسر فيها والي دمشق.
أيّ معركة حسمت النزاع القيسي اليمني سنة ١٧١١؟|عين دارة|عنجر|حطّين|ميسلون|هاجر بعدها كثيرون من اليمنيين.
أيّ معركة فتحت بلاد الشام للعثمانيين سنة ١٥١٦؟|مرج دابق|عنجر|عين جالوت|اليرموك|هزم سليم الأول المماليك.
أيّ حاكم مصري سيطر على بلاد الشام بين ١٨٣١ و١٨٤٠؟|إبراهيم باشا|الخديوي إسماعيل|سعد زغلول|أحمد عرابي|ابن محمد علي.
أين نُفي الأمير بشير الثاني أوّلاً سنة ١٨٤٠؟|مالطا|قبرص|باريس|الإسكندرية|ثم انتقل إلى إسطنبول.
من قاد انتفاضة الفلاحين في كسروان سنة ١٨٥٨؟|طانيوس شاهين|يوسف بك كرم|أبو سمرا غانم|سعيد جنبلاط|كان بيطارًا من ريفون.
أيّ زعيم من إهدن قاوم المتصرفية؟|يوسف بك كرم|طانيوس شاهين|فخر الدين|بشير جنبلاط|نُفي وتوفي في إيطاليا.
ما أوّل مطبعة في جبل لبنان؟|مطبعة دير قزحيا|مطبعة بولاق|المطبعة الأميركية|المطبعة الكاثوليكية|طبعت المزامير سنة ١٦١٠.
من هو معلّم المعلّمين صاحب محيط المحيط؟|بطرس البستاني|ناصيف اليازجي|أحمد فارس الشدياق|جرجي زيدان|أنشأ المدرسة الوطنية.
أيّ مدينة أسّستها صور في شمال أفريقيا؟|قرطاج|الإسكندرية|طنجة|القيروان|تنسب الأسطورة تأسيسها إلى أليسار.
من هي أميرة صور التي تقول الأسطورة إنّها أسّست قرطاج؟|أليسار|أوروبا|زنوبيا|كليوباترا|تُعرف أيضًا بديدون.
على ناووس أيّ ملك وُجدت كتابة فينيقية شهيرة في جبيل؟|أحيرام|حيرام|أشمون عازار|قدموس|معروض في المتحف الوطني.
إلى أيّ ملك أرسل حيرام ملك صور خشب الأرز؟|سليمان|رمسيس|نبوخذنصّر|كورش|بحسب الرواية التوراتية.`,
`في أيّ بلد تقع مدينة الطائف حيث أُقرّت وثيقة الوفاق الوطني سنة ١٩٨٩؟|السعودية|قطر|الكويت|سوريا|اجتمع هناك النواب اللبنانيون.
ما المدة التي أمضاها رجال الاستقلال في قلعة راشيا؟|نحو ١١ يومًا|يومان|شهر كامل|ستة أشهر|من ١١ إلى ٢٢ تشرين الثاني ١٩٤٣.
من هي الفنانة التي عُرفت بجارة القمر؟|فيروز|صباح|ماجدة الرومي|وديع الصافي|من أغنيتها نحنا والقمر جيران.
من وضع لحن النشيد الوطني اللبناني؟|وديع صبرا|عاصي الرحباني|زكي ناصيف|محمد فليفل|اعتُمد سنة ١٩٢٧.
من شارك في صياغة الإعلان العالمي لحقوق الإنسان سنة ١٩٤٨؟|شارل مالك|رياض الصلح|فيليب تقلا|ميشال شيحا|كان من أبرز أعضاء اللجنة.
أيّ أقضية كانت تُعرف بالأقضية الأربعة وضُمّت إلى لبنان الكبير؟|بعلبك والبقاع وحاصبيا وراشيا|المتن والشوف وجزين والكورة|عكار وصور وصيدا وبيروت|كسروان وجبيل والبترون وزغرتا|أضافت إلى لبنان سهله الزراعي.
من كان أوّل حاكم فرنسي على دولة لبنان الكبير؟|جورج ترابو|ألكسندر ميلران|شارل ديغول|جورج بيكو|عيّنه غورو سنة ١٩٢٠.
أيّ إمبراطور روماني زار لبنان وترك نقوشًا لحماية الأشجار؟|هادريان|نيرون|يوليوس قيصر|قسطنطين|نقوشه محفورة في صخور الجبال.
ما أقدم النقوش المعروفة عند نهر الكلب؟|نقوش رمسيس الثاني|نقوش نابوليون|نقوش السلطان سليم|نقوش الإسكندر|كلّ جيش مرّ ترك توقيعه.
أيّ مدينة كانت عاصمة كونتية صليبية؟|طرابلس|زحلة|بعلبك|النبطية|سقطت بيد المماليك سنة ١٢٨٩.
متى سقطت الدولة المعنية؟|١٦٩٧|١٥١٦|١٨٤٢|١٧١١|بوفاة الأمير أحمد بلا وريث ذكر.
متى انتهى عهد الإمارة الشهابية؟|١٨٤٢|١٦٩٧|١٨٦١|١٩١٨|بعزل بشير الثالث.
من كان المفوّض السامي الفرنسي الذي أمر باعتقال رجال الاستقلال؟|جان هيللو|هنري غورو|هنري دو جوفنيل|غبريال بيو|فاستُدعي بعدها وألغيت قراراته.`]
const fr=[`Quel est l’article correct : « ___ école est fermée » ?|L’|La|Le|Les|Devant une voyelle, on élide l’article.
Quel est le pluriel de « un cheval » ?|des chevaux|des chevals|des cheveux|des chevaus|Les cheveux, eux, sont sur la tête.
Quel est le féminin de « beau » ?|belle|beaue|belles|bel|Un bel homme, une belle femme.
Complétez : « Nous ___ libanais. »|sommes|avons|êtes|sont|Verbe être au présent.
Complétez : « Vous ___ faim ? »|avez|êtes|avoir|ont|En français, on a faim.
Quel est le contraire de « toujours » ?|jamais|souvent|parfois|encore|Comme les devoirs faits à temps.
Quel est le synonyme de « content » ?|heureux|triste|fatigué|fâché|Deux mots pour la joie.
Quel jour vient après mardi ?|mercredi|lundi|jeudi|vendredi|Le milieu de la semaine.
Combien font quatre-vingt-dix ?|90|80|70|99|Quatre fois vingt, plus dix.
Combien font soixante-quinze ?|75|65|85|95|Soixante plus quinze.
Quel mot est féminin ?|la voiture|le livre|le stylo|le bureau|Une voiture, même mal garée.
« Je ___ au cinéma. » Choisissez le présent d’aller.|vais|va|aller|allé|Je vais, tu vas, il va.
Quel est le participe passé de « finir » ?|fini|finit|finu|finissé|J’ai fini, enfin.
Quel est le participe passé de « prendre » ?|pris|prendu|prené|prit|J’ai pris le dernier morceau.
Quel est le futur : « Demain, je ___ » ?|dormirai|dormais|dors|ai dormi|Le futur se termine par -ai.
Quel est le pluriel de « un œil » ?|des yeux|des œils|des œuils|des yeuxs|Un pluriel très irrégulier.
Quel mot s’écrit correctement ?|beaucoup|beaucoups|bocoup|beaucous|Toujours invariable.
Quel est le féminin de « acteur » ?|actrice|acteure|acteuse|actresse|Comme directeur, directrice.
Que veut dire « avoir un coup de foudre » ?|Tomber amoureux d’un coup|Avoir peur de l’orage|Être électricien|Se fâcher|L’amour au premier regard.
Que veut dire « il pleut des cordes » ?|Il pleut très fort|Il fait beau|Il neige|Il y a du vent|Prenez un parapluie.
Que veut dire « faire la grasse matinée » ?|Dormir tard|Manger trop|Faire du sport|Partir tôt|Le sport national du dimanche.
Que veut dire « poser un lapin » ?|Ne pas venir au rendez-vous|Adopter un animal|Cuisiner|Courir vite|Et le téléphone est éteint.
Quelle est la bonne préposition : « J’habite ___ Liban » ?|au|en|à|dans|Le Liban est masculin.
Quelle est la bonne préposition : « Je vais ___ France » ?|en|au|à|dans|La France est féminine.
Quelle est la bonne préposition : « Je vais ___ Paris » ?|à|en|au|dans|Devant une ville, on met à.
Quel est le contraire de « riche » ?|pauvre|cher|gros|généreux|Souvent à la fin du mois.
Qui a écrit Les Misérables ?|Victor Hugo|Molière|Émile Zola|Albert Camus|Jean Valjean et Cosette.
Qui a écrit Le Petit Prince ?|Antoine de Saint-Exupéry|Jules Verne|Marcel Pagnol|Jacques Prévert|Il était aussi pilote.
Qui a écrit Le Corbeau et le Renard en français ?|Jean de La Fontaine|Molière|Racine|Voltaire|D’après Ésope.
Comment dit-on « spoon » en français ?|cuillère|fourchette|couteau|assiette|Pour la soupe et le café.
Quel est le pluriel de « un bijou » ?|des bijoux|des bijous|des bijaux|des bijouxs|Un des sept mots en -oux.
Quel mot n’est pas un fruit ?|le poireau|la poire|la pêche|la prune|Le poireau finit dans la soupe.
Quelle phrase est négative ?|Je ne sais pas.|Je sais.|Tu sais ?|Il sait tout.|La phrase préférée de la classe.
Complétez : « ___ livre est à moi. »|Ce|Cet|Cette|Ces|Masculin singulier devant une consonne.
Complétez : « ___ homme est en retard. »|Cet|Ce|Cette|Ces|Cet devant une voyelle ou un h muet.
Quel est l’impératif de « venir » avec tu ?|Viens !|Vient !|Venir !|Venez !|Et vite !
Combien de lettres a l’alphabet français ?|26|25|28|24|Sans compter les accents.
Quel accent y a-t-il sur « forêt » ?|circonflexe|aigu|grave|tréma|Il remplace un ancien s.`,
`Choisissez : « Elle s’est ___ les mains. »|lavé|lavée|lavés|lavées|Le complément les mains est placé après.
Choisissez : « Les pommes que j’ai ___ étaient bonnes. »|mangées|mangé|mangés|mangée|Accord avec que, placé avant.
Choisissez : « Il faut que tu ___ à l’heure. »|sois|es|seras|serais|Il faut que demande le subjonctif.
Choisissez : « Si j’avais le temps, je ___. »|viendrais|viendrai|venais|viens|Imparfait, puis conditionnel.
Choisissez : « C’est la ville ___ je suis né. »|où|que|qui|dont|Où remplace un lieu.
Choisissez : « C’est le film ___ tout le monde parle. »|dont|que|qui|où|On parle de quelque chose.
Quel est le pluriel de « un festival » ?|des festivals|des festivaux|des festivales|des festivauxs|Une exception, comme bals et carnavals.
Quel est le pluriel de « un travail » ?|des travaux|des travails|des travaus|des travailles|Comme ceux de l’autoroute, éternels.
Quel est le féminin de « fou » ?|folle|foue|fole|fousse|Un fou, une folle.
Quel est le féminin de « vieux » ?|vieille|vieuxe|vielle|vieuse|Attention aux deux l et au i.
Quel est le synonyme de « bavard » ?|loquace|muet|timide|paresseux|Celui qui parle pendant le film.
Quel est le contraire de « éphémère » ?|durable|court|fragile|rapide|Éphémère ne dure pas.
Dans « Il le lui donne », que remplace « lui » ?|un COI|un COD|le sujet|un attribut|On donne quelque chose à quelqu’un.
À quel temps est « j’avais fini » ?|plus-que-parfait|passé composé|imparfait|futur antérieur|Auxiliaire à l’imparfait.
À quel temps est « il mangea » ?|passé simple|imparfait|présent|futur simple|Le temps des romans.
Que veut dire « avoir le cafard » ?|Être triste|Avoir faim|Avoir de la chance|Être en retard|Rien à voir avec la cuisine.
Que veut dire « tomber dans les pommes » ?|S’évanouir|Faire un verger|Se tromper|Tomber amoureux|Comme Mme Léa devant vos fautes.
Que veut dire « coûter les yeux de la tête » ?|Être très cher|Être très beau|Faire mal|Être invisible|Comme un café au centre-ville.
Que veut dire « donner sa langue au chat » ?|Abandonner une devinette|Nourrir un chat|Se taire de peur|Mentir|On ne trouve pas la réponse.
Que veut dire « avoir un poil dans la main » ?|Être paresseux|Être poilu|Être adroit|Être riche|Un poil très long, parfois.
Choisissez : « Quels que ___ vos problèmes… »|soient|sont|seraient|seront|Subjonctif pluriel.
Choisissez : « Ils se sont ___ dans la rue. »|rencontrés|rencontré|rencontrée|rencontrer|Accord avec ils.
Quel mot est un adverbe ?|lentement|lenteur|lent|ralentir|Il finit par -ment.
Quel préfixe donne le contraire de « possible » ?|im-|in-|dé-|mal-|Devant p, in devient im.
Quel mot est bien écrit ?|accueil|acceuil|accueuil|aceuil|Le u vient avant le e.
Quel mot est bien écrit ?|malgré|malgrés|mal gré|malgrè|Jamais de s à la fin.
Quel mot est bien écrit ?|parmi|parmis|par mi|parmit|Jamais de s, lui non plus.
Qui a écrit Le Malade imaginaire ?|Molière|Racine|Corneille|Beaumarchais|Il est tombé malade en la jouant.
Qui a écrit L’Étranger ?|Albert Camus|Jean-Paul Sartre|André Gide|Marcel Proust|Publié en 1942.
Quel écrivain libanais a écrit Le Rocher de Tanios ?|Amin Maalouf|Georges Schehadé|Charif Majdalani|Khalil Gibran|Prix Goncourt 1993.
Quelle figure de style : « Cette valise pèse une tonne » ?|hyperbole|litote|euphémisme|oxymore|Une exagération.
Quelle figure de style : « un silence assourdissant » ?|oxymore|comparaison|métonymie|anaphore|Deux mots qui s’opposent.`,
`Choisissez : « Je crains qu’il ne ___ trop tard. »|soit|est|sera|serait|Craindre que demande le subjonctif.
Choisissez : « Bien qu’il ___ tort, il insiste. »|ait|a|aurait|aura|Bien que demande le subjonctif.
Choisissez : « Après qu’il ___ parti, tout le monde a ri. »|fut|soit|serait|sera|Après que demande l’indicatif.
Choisissez : « Elles se sont ___ pendant des heures. »|parlé|parlées|parlés|parler|On parle à quelqu’un : pas d’accord.
Choisissez : « La robe qu’elle s’est ___ coudre. »|fait|faite|faites|faits|Fait suivi d’un infinitif reste invariable.
Comment écrit-on 80 en lettres ?|quatre-vingts|quatre-vingt|quatres-vingts|quatre-vints|Le s disparaît dans quatre-vingt-un.
Comment écrit-on 200 personnes en lettres ?|deux cents personnes|deux cent personnes|deux-cent personne|deux centes personnes|Cent multiplié et final prend un s.
Quel est le pluriel de « un après-midi » en orthographe traditionnelle ?|des après-midi|des après-midis|des aprèss-midi|des après-midies|La réforme de 1990 accepte aussi le s.
Quel nom est masculin ?|pétale|orbite|oasis|anagramme|On dit un pétale.
Quel nom est féminin ?|une espèce|un pétale|un haltère|un tentacule|Une espèce de, même au masculin.
Quelle figure de style : « boire un verre » ?|métonymie|métaphore|oxymore|antithèse|Le contenant pour le contenu.
Quelle figure de style : « Ce n’est pas mauvais » pour dire « c’est bon » ?|litote|hyperbole|allégorie|comparaison|Dire moins pour dire plus.
Que signifie « procrastiner » ?|Remettre à plus tard|Travailler vite|Se vanter|Voyager|On vous expliquera demain.`]
const ar=[`ما جمع كلمة «كتاب»؟|كُتُب|كتابات|كاتبون|مكاتب|جمع تكسير.
ما جمع كلمة «مدرسة»؟|مدارس|مدرسات|دروس|مدرّسون|على وزن مفاعل.
ما مفرد كلمة «أقلام»؟|قلم|قلمة|مقلمة|قلامة|جمع تكسير على وزن أفعال.
ما ضدّ كلمة «كريم»؟|بخيل|غنيّ|لطيف|شجاع|من لا يدفع الحساب أبدًا.
ما ضدّ كلمة «ليل»؟|نهار|مساء|فجر|ظلام|ضدّان لا يلتقيان.
ما ضدّ كلمة «صعب»؟|سهل|طويل|قاسٍ|عميق|ليس كهذا الدرس.
ما مرادف كلمة «أسد»؟|ليث|ذئب|نمر|فهد|للأسد أسماء كثيرة.
ما مرادف كلمة «بيت»؟|منزل|شارع|باب|حديقة|المعنى نفسه.
ما نوع كلمة «ركضَ»؟|فعل ماضٍ|فعل مضارع|اسم|حرف|حدث وانتهى.
ما نوع كلمة «يكتبُ»؟|فعل مضارع|فعل ماضٍ|فعل أمر|مصدر|يبدأ بأحد أحرف أنيت.
ما نوع كلمة «اجلسْ»؟|فعل أمر|فعل ماضٍ|فعل مضارع|اسم فاعل|أكثر فعل تستعمله الآنسة ريم.
كم حرفًا في الأبجدية العربية؟|٢٨|٢٦|٣٠|٢٤|من الألف إلى الياء.
ما مثنّى كلمة «طالب» في حالة الرفع؟|طالبان|طالبين|طلّاب|طالبون|يُرفع المثنّى بالألف.
ما جمع «معلّم» في حالة الرفع؟|معلّمون|معلّمين|معلّمات|معالم|يُرفع جمع المذكّر السالم بالواو.
ما مؤنّث كلمة «أحمر»؟|حمراء|أحمرة|حمرة|حُمر|على وزن فعلاء.
ما مؤنّث كلمة «أسد»؟|لبؤة|أسدة|شبل|ناقة|وصغيرها شبل.
ما صغير الحصان؟|مُهر|جرو|شبل|فرخ|والجرو صغير الكلب.
ما صوت الحصان؟|صهيل|نباح|مواء|زئير|والزئير للأسد.
ما صوت القطّة؟|مواء|عواء|خرير|نقيق|والنقيق للضفدع.
ما صوت الماء الجاري؟|خرير|حفيف|هدير المحرّك|صهيل|والحفيف للشجر.
«الطالبُ مجتهدٌ». ما إعراب «الطالبُ»؟|مبتدأ مرفوع|خبر مرفوع|فاعل مرفوع|مفعول به|تبدأ به الجملة الاسمية.
«الجوُّ جميلٌ». ما إعراب «جميلٌ»؟|خبر مرفوع|مبتدأ مرفوع|نعت|حال|يخبرنا عن الجوّ.
«أكلَ الولدُ التفاحةَ». ما إعراب «التفاحةَ»؟|مفعول به منصوب|فاعل مرفوع|مبتدأ|مضاف إليه|وقع عليها الأكل.
«نامَ الطفلُ». ما إعراب «الطفلُ»؟|فاعل مرفوع|مفعول به|مبتدأ|خبر|هو من قام بالنوم.
أيّ كلمة حرف جرّ؟|في|هو|كتب|كان|من، إلى، عن، على، في.
ما علامة جرّ الاسم المفرد؟|الكسرة|الضمّة|الفتحة|السكون|بعد حروف الجرّ.
ما نوع الجملة «وصلَ القطارُ»؟|فعلية|اسمية|شبه جملة|شرطية|تبدأ بفعل.
ما نوع الجملة «القطارُ وصلَ»؟|اسمية|فعلية|شرطية|قسم|تبدأ باسم.
أيّ كلمة تُكتب بتاء مربوطة؟|مدينة|بيت|وقت|بنت|تُلفظ هاءً عند الوقف.
ما اسم الفاعل من «كتبَ»؟|كاتب|مكتوب|كتابة|مكتب|على وزن فاعل.
ما اسم المفعول من «كسرَ»؟|مكسور|كاسر|كسر|منكسر|على وزن مفعول.
ما مصدر الفعل «قرأَ»؟|قراءة|قارئ|مقروء|قرآني|اسم يدلّ على الحدث.
ما معنى «الفصحى»؟|اللغة العربية المعيارية|اللهجة المحكية|الشعر فقط|لغة قديمة منسية|لغة الكتب ونشرات الأخبار.
أكمل المثل: «من جدّ ___».|وجد|نام|أكل|ندم|ومن زرع حصد.
أكمل المثل: «العين بصيرة و___».|اليد قصيرة|الجيبة كبيرة|القلب بعيد|الأذن طويلة|خصوصًا آخر الشهر.
أكمل المثل: «في التأنّي السلامة وفي ___».|العجلة الندامة|النوم الراحة|السرعة الفوز|الحركة البركة|قلها للسائق.
أكمل المثل: «الصديق وقت ___».|الضيق|العشاء|الفرح|النوم|ووقت الامتحان.
ما ضدّ كلمة «باع»؟|اشترى|ربح|أعطى|خسر|فعلان متقابلان.`,
`«كانَ الطقسُ باردًا». ما إعراب «باردًا»؟|خبر كان منصوب|اسم كان مرفوع|حال منصوبة|مفعول به|كان ترفع الاسم وتنصب الخبر.
«إنَّ العلمَ نورٌ». ما إعراب «العلمَ»؟|اسم إنّ منصوب|خبر إنّ مرفوع|مبتدأ مرفوع|مفعول به|إنّ تعمل عكس كان.
«جاءَ الولدُ ضاحكًا». ما إعراب «ضاحكًا»؟|حال منصوبة|نعت|خبر|مفعول به|تبيّن هيئة الولد.
«قرأتُ كتابًا مفيدًا». ما إعراب «مفيدًا»؟|نعت منصوب|حال|خبر|بدل|يتبع المنعوت في إعرابه.
«كتابُ الطالبِ جديدٌ». ما إعراب «الطالبِ»؟|مضاف إليه مجرور|نعت|مبتدأ|فاعل|الكتاب مضاف إليه.
«كُسِرَ الزجاجُ». ما إعراب «الزجاجُ»؟|نائب فاعل|فاعل|مفعول به|مبتدأ|الفعل مبني للمجهول.
أيّ فعل من أخوات كان؟|أصبحَ|لعلَّ|ليتَ|ظنَّ|وكذلك صار وبات وأمسى.
أيّ حرف من أخوات إنّ؟|لعلَّ|أصبحَ|صارَ|لم|وكذلك ليت ولكنّ وكأنّ.
ما عمل «لم» في الفعل المضارع؟|الجزم|النصب|الرفع|الجرّ|لم يكتبْ.
ما عمل «لن» في الفعل المضارع؟|النصب|الجزم|الرفع|الجرّ|لن أنامَ في الصفّ.
«يا طالبُ، انتبه!» ما أسلوب الجملة؟|نداء|تعجّب|استفهام|نفي|يا أداة نداء.
«ما أجملَ السماءَ!» ما أسلوب الجملة؟|تعجّب|استفهام|نفي|نداء|على صيغة ما أفعل.
«وجهُها كالقمر». ما الصورة البيانية؟|تشبيه|استعارة|كناية|جناس|الأداة هي الكاف.
«ابتسمَ الصباحُ». ما الصورة البيانية؟|استعارة|تشبيه|طباق|سجع|الصباح لا يبتسم فعلاً.
«فلانٌ نظيفُ اليد». ما الصورة البيانية؟|كناية|تشبيه|جناس|طباق|أي أنّه أمين.
ما العلاقة بين «الليل» و«النهار» في علم البديع؟|طباق|جناس|سجع|ترادف|كلمتان متضادّتان.
من الملقّب بأمير الشعراء؟|أحمد شوقي|المتنبي|نزار قباني|حافظ إبراهيم|بويع بالإمارة سنة ١٩٢٧.
من شاعر «الخيل والليل والبيداء تعرفني»؟|المتنبي|أبو تمام|عنترة|امرؤ القيس|كان معجبًا بنفسه قليلاً.
من وضع علم العروض؟|الخليل بن أحمد|سيبويه|الجاحظ|ابن جنّي|استخرج بحور الشعر.
من صاحب «الكتاب» أشهر كتب النحو؟|سيبويه|الخليل|الكسائي|ابن خلدون|لا يزال يبكي.
من مؤلّف كتاب «البخلاء»؟|الجاحظ|ابن المقفّع|المعرّي|الأصفهاني|لا بدّ أنّه عرف أصدقاءكم.
من نقل «كليلة ودمنة» إلى العربية؟|ابن المقفّع|الجاحظ|ابن رشد|الهمذاني|حكايات على ألسنة الحيوانات.
من مؤلّف «مرداد»؟|ميخائيل نعيمة|جبران|أمين الريحاني|مارون عبود|ناسك الشخروب.
من شاعر القصيدة التي مطلعها «قفا نبكِ»؟|امرؤ القيس|زهير|لبيد|طرفة|أوّل المعلّقات شهرة.
ما جمع كلمة «قاضٍ»؟|قضاة|قاضون|قواضٍ|أقضية|والأقضية جمع قضاء.
ما جمع كلمة «مستشفى»؟|مستشفيات|مستشافٍ|مستشفون|مشافٍ فقط|جمع مؤنّث سالم.
ما وزن كلمة «استخراج»؟|استفعال|افتعال|انفعال|تفعيل|مصدر الفعل استفعل.
ما الجذر الثلاثي لكلمة «استقلال»؟|قلل|سقل|قول|سلل|من الفعل استقلّ.
أيّ كلمة همزتها صحيحة؟|سؤال|سئال|سأال|سءال|همزة مفتوحة بعد ضمّ.
أيّ كلمة همزتها صحيحة؟|مسؤول|مسئوول|مسأول|مسوؤل|وتُكتب أيضًا مسئول في مصر.
ما معنى كلمة «الغيث»؟|المطر|الغضب|الغياب|الغيم الأسود|مطر فيه خير.
ما معنى كلمة «الكرى»؟|النوم|الأرض|الكرم|السهر|ما يحلم به كلّ طالب.`,
`«حضرَ الطلابُ إلّا طالبًا». ما إعراب «طالبًا»؟|مستثنى منصوب|حال|بدل|مفعول به|بعد إلّا في جملة تامة مثبتة.
«اشتريتُ رطلاً عنبًا». ما إعراب «عنبًا»؟|تمييز|حال|نعت|مضاف إليه|يوضح المقدار.
«وقفتُ احترامًا للمعلّم». ما إعراب «احترامًا»؟|مفعول لأجله|مفعول مطلق|حال|تمييز|يبيّن سبب الوقوف.
«ضربتُ الكرةَ ضربًا». ما إعراب «ضربًا»؟|مفعول مطلق|مفعول لأجله|حال|تمييز|مصدر يؤكّد الفعل.
«سهرتُ ليلةً». ما إعراب «ليلةً»؟|مفعول فيه|مفعول به|حال|تمييز|ظرف زمان.
ما إعراب «أبوك» في «جاءَ أبوك»؟|فاعل مرفوع بالواو|فاعل مرفوع بالضمة|مبتدأ|مفعول به|من الأسماء الخمسة.
أيّ كلمة ممنوعة من الصرف؟|مساجد|كتاب|قلم|رجل|صيغة منتهى الجموع.
كيف نكتب «١٥ طالبة»؟|خمسَ عشرةَ طالبةً|خمسةَ عشرَ طالبةً|خمسةَ عشرةَ طالبةً|خمسَ عشرَ طالبةً|الآحاد تخالف المعدود والعشرة توافقه.
كيف نكتب «٣ أقلام»؟|ثلاثةُ أقلامٍ|ثلاثُ أقلامٍ|ثلاثةُ قلمٍ|ثلاثُ أقلامًا|القلم مذكّر فيؤنّث العدد.
ما بحر «إنّ الذي سمكَ السماءَ بنى لنا»؟|الكامل|الطويل|الوافر|الرجز|متفاعلن متفاعلن متفاعلن.
كم بحرًا في الشعر العربي بعد إضافة الأخفش؟|١٦|١٤|١٢|٢٠|أضاف المتدارك إلى بحور الخليل.
«صليلُ السيوف» و«صليلُ الحليّ». كلمة صليل تدلّ على ماذا؟|صوت المعدن|لون الذهب|سرعة الضربة|ثقل السلاح|رنين الحديد.
من أسّس الرابطة القلمية في نيويورك مع رفاقه المهجريين؟|جبران خليل جبران|خليل مطران|إلياس أبو شبكة|سعيد عقل|أُعلنت سنة ١٩٢٠.`]
const rows=t=>t.trim().split('\n').map(x=>x.split('|'))
export const bank={0:geo.map(rows),3:hist.map(rows),4:fr.map(rows),6:ar.map(rows)}

/* ---------- maths: every exam gets its own numbers ---------- */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=L=>L[R(0,L.length-1)]
const gcd=(a,b)=>b?gcd(b,a%b):a,fr2=(a,b)=>{const g=gcd(Math.abs(a),b)||1;return b/g===1?String(a/g):a/g+'/'+b/g}
const num=(q,x,wrong,why,f=String)=>{const key=f(x),W=[];for(const w of [...wrong,x+1,x-1,x+2,x+10,x-2,x+3]){const s=f(w);if(s!==key&&!W.includes(s))W.push(s)}return [q,key,...W.slice(0,3),why]}
const EASY=[
 ()=>{const p=pick([10,15,20,25,30,40]),n=R(3,24)*20,x=n*p/100;return num('What is '+p+'% of '+n+'?',x,[x+n/20,x*2,x-n/20],p+'% means '+p+' out of every 100.')},
 ()=>{const a=R(12,30),b=R(2,6),c=R(2,6),d=R(1,9),x=a-b*c+d;return num('Evaluate '+a+' − '+b+' × '+c+' + '+d+'.',x,[(a-b)*c+d,a-b*(c+d),x+2*b],'Multiply first.',v=>String(v).replace('-','−'))},
 ()=>{const x=R(3,15),a=R(2,9),b=R(2,20);return num('Solve '+a+'x + '+b+' = '+(a*x+b)+'.',x,[x+a,x-2,a*x],'Subtract '+b+', then divide by '+a+'.')},
 ()=>{const a=R(12,29),b=R(4,9);return num('What is '+a+' × '+b+'?',a*b,[a*b+10,a*b-b,a*b+b],'Split it: '+(a-a%10)+' × '+b+' plus '+a%10+' × '+b+'.')},
 ()=>{const a=R(11,19);return num('What is '+a+'²?',a*a,[a*2,a*a+a,a*a-10],a+' × '+a+'.')},
 ()=>{const a=R(6,15);return num('What is √'+a*a+'?',a,[a*2,a+1,a-1],a+' × '+a+' = '+a*a+'.')},
 ()=>{const k=R(2,6),t=R(2,5)*k,p=R(3,9);return num(k+' man’oushe cost $'+k*p+'. How much do '+(k+t)+' cost?',(k+t)*p,[(k+t)*p+k,t*p,k*p+t],'One costs $'+p+'.')},
 ()=>{const a=R(4,12),b=R(5,14);return num('A rectangle is '+a+' by '+b+'. What is its perimeter?',2*(a+b),[a*b,a+b,2*a+b],'Add the four sides.')},
 ()=>{const a=R(3,9),b=R(3,9)*2;return num('A triangle has base '+b+' and height '+a+'. What is its area?',a*b/2,[a*b,a+b,a*b/2+b],'Base × height ÷ 2.')},
 ()=>{const a=R(-9,-2),b=R(3,12);return num('What is '+a+' − '+b+'?',a-b,[a+b,b-a,-a-b+1],'Both push you down.').map(x=>x.replace('-','−'))},
 ()=>{const h=R(2,5),m=pick([15,20,30,45]),s=R(7,10);const e=h*60+m;return num('School starts at '+s+':00 and lasts '+h+' h '+m+' min. How many minutes is that?',e,[h*100+m,e+60,h*60],h+' × 60 + '+m+'.')},
 ()=>{const x=R(2,9),y=R(2,9),a=R(2,5);return num('If x = '+x+' and y = '+y+', what is '+a+'x + y²?',a*x+y*y,[a*x+2*y,(a+x)+y*y,a*x+y],'Square y before adding.')},
 ()=>{const n=R(5,9),s=R(10,18);return num('The mean of '+n+' grades is '+s+'. What is their total?',n*s,[n*s+n,n+s,n*s-s],'Mean × number of grades.')},
 ()=>{const d=pick([2,4,5]),a=R(1,d-1),b=pick([20,40,60,80]);return num('What is '+fr2(a,d)+' of '+b+'?',b*a/d,[b/d+a,b*d/a,b-b*a/d+5],'Divide by the bottom, multiply by the top.',x=>String(Math.round(x*100)/100))}]
const MID=[
 ()=>{const p=pick([10,20,30,50]),x=p*p/100;return num('A price rises '+p+'% and then falls '+p+'%. How far below the start does it end?',x,[0,p,x*2],'(1 + '+p/100+') × (1 − '+p/100+') = '+(1-x/100).toFixed(2).replace(/0$/,'')+'.',v=>Math.round(v*100)/100+'%')},
 ()=>{const n=R(4,7),m=R(11,16),s=R(8,20),L=n*m-s;return num('The mean of '+n+' grades is '+m+'. '+(n-1)+' of them sum to '+L+'. What is the last one?',s,[m,s+2,s-3],'The total must be '+n*m+'.')},
 ()=>{const [a,b,c]=pick([[3,4,5],[5,12,13],[8,15,17],[6,8,10],[7,24,25],[9,12,15]]);return num('A right triangle has hypotenuse '+c+' and one leg '+a+'. What is the other leg?',b,[c-a,b+2,a+c],c+'² − '+a+'² = '+b+'².')},
 ()=>{const x=R(3,9),y=R(1,8);return num('x + y = '+(x+y)+' and x − y = '+String(x-y).replace('-','−')+'. What is xy?',x*y,[x+y,x*y+x,x*y-y],'Add the two lines to find x = '+x+'.')},
 ()=>{const a=R(2,6),b=R(2,7);return num('Which positive x solves x² + '+a+'x − '+b*(a+b)+' = 0?',b,[a+b,a,b*2],'(x − '+b+')(x + '+(a+b)+') = 0.')},
 ()=>{const a=R(2,5),m=R(2,4),n=R(2,4);return num('Simplify '+a+'^'+m+' × '+a+'^'+n+' as a power of '+a+'. What is the exponent?',m+n,[m*n,m+n+1,Math.abs(m-n)],'Add the exponents.')},
 ()=>{const a=R(3,9),k=R(2,5),n=R(8,15);return num('A sequence starts '+[a,a+k,a+2*k].join(', ')+'… What is term number '+n+'?',a+(n-1)*k,[a+n*k,n*k,a+(n-2)*k],'Start at '+a+' and add '+k+' a total of '+(n-1)+' times.')},
 ()=>{const v=pick([60,80,90,100,120]),t=pick([1.5,2.5,.5,.75]);return num('A bus drives at '+v+' km/h for '+t+' hours. How far does it go?',v*t,[v/t,v*t+10,v+t*10],'Speed × time.',x=>Math.round(x*10)/10+' km')},
 ()=>{const d=pick([[1,6],[2,6],[3,6]]);return [pick(['A die is rolled once.','You roll one fair die.'])+' What is the probability of getting more than '+(6-d[0])+'?',fr2(d[0],6),...['1/6','1/3','1/2','2/3','5/6'].filter(x=>x!==fr2(d[0],6)).slice(0,3),d[0]+' good faces out of 6.']},
 ()=>{const b=R(2,6),r=R(2,6);return ['A bag has '+b+' blue and '+r+' red balls. What is the probability of picking a red one?',fr2(r,b+r),...[...new Set([fr2(b,b+r)===fr2(r,b+r)?'2/3':fr2(b,b+r),fr2(1,r+1),fr2(1,b+r+1),fr2(r+1,b+r+2),'3/17'])].filter(x=>x!==fr2(r,b+r)).slice(0,3),r+' red out of '+(b+r)+'.']},
 ()=>{const n=R(5,10);return num('What is the sum of the angles of a polygon with '+n+' sides?',(n-2)*180,[n*180,(n-1)*180,(n-2)*90],'Cut it into '+(n-2)+' triangles.',x=>x+'°')},
 ()=>{const r=R(2,9);return num('A circle has radius '+r+'. What is its area?',r*r,[2*r,r,4*r],'π r².',x=>x+'π')},
 ()=>{const a=R(25,75),b=R(25,75),x=180-a-b;return num('Two angles of a triangle are '+a+'° and '+b+'°. What is the third?',x,[x+10,90-Math.min(a,b),a+b],'They always add up to 180°.',v=>v+'°')},
 ()=>{const w=R(2,5)*2,d=R(3,8),W=pick([2,4]);return num(w+' workers finish a wall in '+d*W+' days. How many days do '+w*W+' workers need?',d,[d*W*W,d*W-W,d+W],'More workers, fewer days.')}]
const HARD=[
 ()=>{const b=pick([2,3,5]),x=R(2,4);return num('If log base '+b+' of x is '+x+', what is x?',b**x,[b*x,x**b===b**x?b**x+b:x**b,b**x+b],b+' to the power '+x+'.')},
 ()=>{const a=R(1,4),b=a+2*R(1,3);return num('f(x) = x² − '+(a+b)+'x + '+a*b+'. Where is its lowest point?',(a+b)/2,[a,b,a+b],'Halfway between the roots '+a+' and '+b+'.',x=>'x = '+x)},
 ()=>{const k=R(2,6);return num('For which positive k does x² − kx + '+k*k+' = 0 … no. Simpler: for which positive k does x² − kx + '+k*k/1+' have discriminant 0?',2*k,[k,4*k,k*k],'k² = 4 × '+k*k+'.')},
 ()=>{const n=R(5,8);return num('In how many ways can you choose 2 class delegates from '+n+' students?',n*(n-1)/2,[n*(n-1),n*2,n+2],n+' × '+(n-1)+' ÷ 2, because order does not matter.')},
 ()=>{const n=R(4,6),f=[24,120,720][n-4];return num('In how many orders can '+n+' friends stand in a dabke line?',f,[n*n,f/2,n*(n-1)],n+'! = '+f+'.')},
 ()=>{const a=R(2,5),n=R(3,5);return num('What is the derivative of '+a+'x^'+n+' at x = 1?',a*n,[a*(n-1),a+n,a*n-n],'Bring the exponent down.')},
 ()=>{const s=R(7,11),w=Math.min(s-1,13-s);return [ 'Two dice are rolled. What is the probability that the sum is '+s+'?',fr2(w,36),...[...new Set([fr2(w+1,36),fr2(Math.max(1,w-1),36),fr2(1,11),'1/12','7/36'])].filter(x=>x!==fr2(w,36)).slice(0,3),w+' good pairs out of 36.']},
 ()=>{const r=pick([10,20]),y=100*pick([1,2,5,10]),x=y*(1+r/100)**2;return num('You put $'+y+' at '+r+'% a year. How much after 2 years, with interest on interest?',Math.round(x),[y*(1+2*r/100),y*(1+r/100),Math.round(x+y*r/100)],'Multiply by '+(1+r/100)+' twice.',v=>'$'+Math.round(v))}]
HARD.splice(2,1,()=>{const k=R(2,7);return num('For which positive k does x² − kx + '+k*k+' = 0 have exactly one solution?',2*k,[k,4*k,k+2],'The discriminant k² − 4 × '+k*k+' must be 0.')})
export function mathsExam(){const mixed=L=>L.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return [...mixed(EASY).slice(0,4),...mixed(MID).slice(0,4),...mixed(HARD).slice(0,2)].map(f=>f())}

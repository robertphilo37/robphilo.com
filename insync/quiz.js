// Buzz Board: pick a clue off the board, buzz in first, type your answer.
// Each category runs from the easiest clue to the hardest. Answers list every spelling that counts, split by |.
const CLUES=[
['State Capitals',['It’s the capital of New York','Albany'],['This Kentucky capital sounds like a hot dog','Frankfort|Frankfurt'],['It’s the only state capital with three words in its name','Salt Lake City'],['No road leads to this state capital, so you arrive by boat or plane','Juneau'],['It’s the state capital with the fewest people','Montpelier']],
['Under the Sea',['A long spiral tusk earned this whale the nickname “unicorn of the sea”','Narwhal'],['The deepest spot in the ocean is in this Pacific trench','Mariana Trench|Mariana|Marianas|Marianas Trench'],['It’s the largest fish in the sea','Whale shark'],['An octopus has this many hearts','3|Three'],['It’s the color of an octopus’s blood','Blue']],
['Rhyme Time',['A baby bird with the flu','Sick chick'],['A fake little horse','Phony pony'],['An author who gets better grades than the others','Brighter writer'],['A flower that won’t get off the couch','Lazy daisy'],['A doctor who operates on caviar fish','Sturgeon surgeon']],
['It Starts With Q',['This savory egg pie has a famous Lorraine version','Quiche'],['This small, rich country hosted the 2022 World Cup','Qatar'],['He’s the bell ringer of Notre Dame','Quasimodo'],['It’s Canada’s largest province by area','Quebec'],['It’s the minimum number of members who must show up before a group can vote','Quorum']],
['Disney and Pixar',['She curses the princess in Sleeping Beauty','Maleficent'],['He’s Nemo’s dad','Marlin'],['He’s the neighbor kid who tortures toys in Toy Story','Sid|Sid Phillips'],['It’s the first name of the old man in Up','Carl|Carl Fredricksen'],['Remy the rat cooks at this Paris restaurant','Gusteau’s|Gusteau|Gustos|Gusto']],
['US Presidents',['He’s the only president who resigned','Richard Nixon|Nixon'],['He made the Louisiana Purchase','Thomas Jefferson|Jefferson'],['After he was president, he became chief justice of the Supreme Court','William Howard Taft|Taft|William Taft'],['He died after only a month in office','William Henry Harrison|William Harrison|Harrison'],['He’s the only president who never married','James Buchanan|Buchanan']],
['Outer Space',['It’s the hottest planet in the solar system','Venus'],['It’s the closest big galaxy to the Milky Way','Andromeda|Andromeda Galaxy'],['It’s Saturn’s largest moon','Titan'],['This moon of Jupiter is the largest in the solar system','Ganymede'],['This volcano on Mars is the tallest in the solar system','Olympus Mons|Mount Olympus|Mons Olympus']],
['Good Eats',['By weight, it’s the world’s most expensive spice','Saffron'],['Classic pesto is made with these nuts','Pine nuts|Pine nut|Pine|Pinon|Pignoli'],['This cooked mix of flour and fat thickens gumbo and gravy','Roux'],['This pasta’s name means “little tongues” in Italian','Linguine|Linguini'],['This spiky fruit smells so bad that Singapore bans it on trains','Durian']],
['Fast Food',['Dave Thomas named this chain after his daughter','Wendy’s|Wendys'],['He started Chick-fil-A','Truett Cathy|S Truett Cathy|Cathy|Samuel Truett Cathy'],['He was selling milkshake mixers when he found McDonald’s','Ray Kroc|Kroc'],['Popeyes started just outside this Southern city','New Orleans'],['Founded in 1921, this slider chain is known as America’s first fast food chain','White Castle']],
['The 90s',['She was the first sheep cloned from an adult cell','Dolly'],['This three-character bug was supposed to crash the world’s computers at midnight','Y2K|Millennium bug'],['Los del Río had the whole world doing this dance in 1996','Macarena'],['It was Rachel’s last name on Friends','Green|Greene'],['This bright comet hung in the sky for months in 1997','Hale-Bopp|Hale Bop']],
['Sports',['Players sweep the ice in front of a sliding stone in this sport','Curling'],['It’s the only tennis Grand Slam played on grass','Wimbledon'],['The Kentucky Derby winner gets a blanket of these flowers','Roses|Rose|Red roses'],['It’s the bird name for three strikes in a row in bowling','Turkey'],['Baseball’s Iron Man, he played 2,632 games in a row','Cal Ripken Jr|Cal Ripken|Ripken']],
['Georgia on My Mind',['It’s the giant swamp on the Georgia-Florida line','Okefenokee|Okefenokee Swamp'],['Juliette Gordon Low started this group in Savannah in 1912','Girl Scouts|Girl Scouts of America|Girl Scouts of the USA'],['He founded the colony of Georgia','James Oglethorpe|Oglethorpe'],['This mountain town was the site of a gold rush in the 1820s','Dahlonega'],['It’s the highest mountain in Georgia','Brasstown Bald|Brasstown']],
['World Capitals',['It’s the capital of Canada','Ottawa'],['It’s the capital of Australia','Canberra'],['It’s the capital of Turkey','Ankara'],['It’s the capital of Iceland','Reykjavik|Rekjavik|Reykavik|Reykjavic'],['It’s the capital of Nepal','Kathmandu|Katmandu']],
['Wild Animals',['This animal moves so slowly that algae grows in its fur','Sloth'],['It’s what you call a group of crows','Murder'],['It’s the fastest bird in a dive','Peregrine falcon|Peregrine|Falcon'],['It’s the largest rodent in the world','Capybara'],['This Australian animal’s poop is shaped like cubes','Wombat']],
['The Human Body',['It’s the longest bone in your body','Femur|Thigh bone|Thighbone'],['This organ makes insulin','Pancreas'],['It’s the medical name for the collarbone','Clavicle'],['It’s the medical name for the voice box','Larynx'],['The smallest bone in your body, it’s named after part of a saddle','Stapes|Stirrup']],
['Spanish Class',['“Mariposa” is this insect','Butterfly'],['“Jueves” is this day of the week','Thursday'],['“Cuchara” is this piece of silverware','Spoon'],['“Izquierda” is this direction','Left'],['“Murciélago” is this animal','Bat']],
['Bible Stories',['He lost his strength when his hair was cut','Samson'],['He was Moses’s brother','Aaron'],['It was the apostle Paul’s name before he was Paul','Saul|Saul of Tarsus'],['He lived to be 969','Methuselah|Methusela'],['“Jesus wept” is in this book','John|Gospel of John']],
['Board Games',['It’s the most expensive property in Monopoly','Boardwalk|Board walk'],['A blank tile in Scrabble is worth this many points','0|Zero|None|Nothing'],['Holding Australia is a classic strategy in this game','Risk'],['It’s the only chess move that moves two of your pieces at once','Castling|Castle'],['Players surround each other with black and white stones in this ancient game','Go']],
['Christmas',['Sugar plums dance in this Tchaikovsky ballet','Nutcracker'],['He was Scrooge’s business partner','Jacob Marley|Marley'],['He’s the angel in It’s a Wonderful Life','Clarence|Clarence Odbody'],['Poinsettias come from this country','Mexico'],['Add up every gift in The Twelve Days of Christmas and you get this many','364|Three hundred sixty four']],
['Music',['He was known as the Man in Black','Johnny Cash|Cash'],['Rumours is this band’s biggest album','Fleetwood Mac'],['He wrote the Moonlight Sonata','Beethoven|Ludwig van Beethoven'],['Yo-Yo Ma plays this instrument','Cello'],['Prince was from this city','Minneapolis']],
['Superheroes',['It’s Superman’s home planet','Krypton'],['Peter Parker sells photos to this newspaper','Daily Bugle|Bugle'],['Thor’s hammer goes by this name','Mjolnir|Mjollnir|Mjolner'],['It’s the last name of Alfred, Batman’s butler','Pennyworth'],['It’s Deadpool’s real name','Wade Wilson|Wade']],
['By the Numbers',['It’s the square root of 144','12|Twelve'],['Water boils at this many degrees Fahrenheit','212'],['The Roman numeral D is this number','500|Five hundred'],['There are this many feet in a mile','5280'],['The five angles inside a pentagon add up to this many degrees','540']],
['American Landmarks',['The Liberty Bell is in this city','Philadelphia|Philly'],['The Space Needle is in this city','Seattle'],['The Biltmore Estate is in this North Carolina city','Asheville'],['The Hoover Dam created this lake','Lake Mead|Mead'],['Oregon has this lake, the deepest in the country','Crater Lake|Crater']],
['Inventions',['The inventor of dynamite, he left his fortune to fund prizes','Alfred Nobel|Nobel'],['Jonas Salk made the first widely used vaccine for this disease','Polio'],['Burrs stuck to a dog gave a Swiss engineer the idea for this fastener','Velcro|Hook and loop'],['Paper was invented in this country','China'],['He invented the World Wide Web','Tim Berners-Lee|Berners Lee|Tim Berners Lee']],
['On the Bookshelf',['He’s the lion in the Narnia books','Aslan'],['He wrote 1984 and Animal Farm','George Orwell|Orwell'],['She wrote Frankenstein','Mary Shelley|Shelley'],['She’s the woman Jay Gatsby loves','Daisy Buchanan|Daisy'],['He wrote The Grapes of Wrath','John Steinbeck|Steinbeck']],
['Good Dogs',['It’s the fastest dog breed','Greyhound'],['This sled dog finished the 1925 run that brought medicine to Nome, Alaska','Balto'],['This fluffy Chinese breed is known for its blue-black tongue','Chow Chow|Chow'],['This African breed is known for not barking','Basenji'],['Eddie on Frasier was this breed','Jack Russell Terrier|Jack Russell']],
['Wild Weather',['It’s a tornado over water','Waterspout|Water spout'],['This tool measures air pressure','Barometer'],['The Saffir-Simpson scale rates these','Hurricanes|Hurricane'],['These towering clouds bring thunderstorms','Cumulonimbus'],['On a weather map, this line connects places with the same air pressure','Isobar|Isobars']],
['Money Money Money',['He’s on the twenty-dollar bill','Andrew Jackson|Jackson'],['It’s the currency of India','Rupee|Rupees|Indian rupee'],['He’s on the fifty-dollar bill','Ulysses S. Grant|Ulysses Grant|Grant'],['It’s the currency of Switzerland','Swiss franc|Franc|Francs'],['Lincoln’s Treasury secretary, he was on the ten-thousand-dollar bill','Salmon P. Chase|Salmon Chase|Chase']],
['On the Calendar',['It’s the day before Ash Wednesday','Mardi Gras|Fat Tuesday|Shrove Tuesday|Pancake Day'],['January is named for this two-faced Roman god','Janus'],['Cinco de Mayo marks Mexico’s victory over this country','France'],['Halloween babies have this zodiac sign','Scorpio'],['The name September comes from the Latin word for this number','7|Seven']],
['Shape Up',['It’s the shape of a cell in a honeycomb','Hexagon'],['It’s the distance all the way around a circle','Circumference'],['It’s the longest side of a right triangle','Hypotenuse'],['It’s a triangle with no equal sides','Scalene|Scalene triangle'],['It has 12 sides','Dodecagon']],
['Name That Movie',['A weatherman lives February 2 over and over','Groundhog Day'],['A boy tells his psychologist that he sees dead people','Sixth Sense'],['Thieves sneak into a man’s dreams to plant an idea','Inception'],['Rick runs a nightclub in Morocco during World War II','Casablanca'],['A newspaper tycoon’s last word is “Rosebud”','Citizen Kane']],
['Tech Talk',['Amazon started out selling only these','Books|Book'],['It’s what the U in USB stands for','Universal'],['The founders of Google met at this university','Stanford'],['The company behind BlackBerry phones is from this country','Canada'],['It’s what the HT in HTML stands for','Hypertext|Hyper text']],
['Fly the Flag',['A blue six-pointed star is on this country’s flag','Israel'],['It’s the only US state flag with the Union Jack on it','Hawaii'],['It’s the only country whose flag isn’t a rectangle or a square','Nepal'],['A green cedar tree is on this country’s flag','Lebanon'],['An AK-47 is on this African country’s flag','Mozambique']],
['Myths and Legends',['His wax wings melted when he flew too close to the sun','Icarus'],['Half man and half bull, he lived in a maze','Minotaur'],['The dead cross this river to reach the Greek underworld','Styx|River Styx|Acheron'],['He has to roll a boulder uphill forever','Sisyphus|Sysiphus|Sisyfus'],['She waited 20 years for Odysseus to come home','Penelope']],
['Bodies of Water',['This canal connects the Mediterranean and the Red Sea','Suez|Suez Canal'],['This river runs through Paris','Seine|River Seine|Seine River'],['It’s the only Great Lake entirely inside the United States','Lake Michigan|Michigan'],['This strait separates Alaska and Russia','Bering Strait|Bering|Bering Straits'],['This lake in Siberia is the deepest in the world','Lake Baikal|Baikal']],
['Fairy Tales',['Jack traded this for magic beans','Cow|His cow'],['These German brothers collected Hansel and Gretel and Rapunzel','Brothers Grimm|Grimm|Grimm Brothers|Grimms'],['He’s the only one of Disney’s seven dwarfs without a beard','Dopey'],['This Danish author wrote The Little Mermaid','Hans Christian Andersen|Andersen|Hans Christian Anderson|Anderson'],['The Pied Piper got rid of the rats in this German town','Hamelin|Hamlin|Hameln']],
['American History',['The Pilgrims crossed the Atlantic on this ship','Mayflower'],['The United States bought Alaska from this country','Russia|Russian Empire'],['It was the first state to ratify the Constitution','Delaware'],['This 1954 Supreme Court case ended legal segregation in public schools','Brown v. Board of Education|Brown v Board|Brown vs Board|Brown vs Board of Education|Brown versus Board of Education|Brown versus Board'],['Lee surrendered to Grant in this Virginia village','Appomattox|Appomattox Court House|Appomattox Courthouse|Appomatox']],
['What Does It Stand For?',['The L in laser stands for this','Light'],['RSVP is short for a phrase in this language','French'],['The U in scuba stands for this','Underwater'],['The I in ISBN, the number on a book, stands for this','International'],['The S in Harry S. Truman stood for this','Nothing|Nothing at all|It stood for nothing']],
['TV Towns',['The Simpsons live in this town','Springfield'],['The Office is set in this Pennsylvania city','Scranton'],['Cheers is set in this city','Boston'],['Breaking Bad is set in this city','Albuquerque|Albuquerque New Mexico|Albequerque|Alburquerque'],['Gilligan’s castaways left Hawaii on this boat','SS Minnow|Minnow|S.S. Minnow']],
['Around the World',['It’s the only country that shares a land border with Portugal','Spain'],['This city used to be called Constantinople','Istanbul'],['It’s the largest island in the world','Greenland'],['These mountains divide Europe from Asia','Ural Mountains|Urals|Ural'],['This small country is completely surrounded by South Africa','Lesotho']],
['Across America',['Utah, Colorado and New Mexico meet this state at the Four Corners','Arizona'],['The lowest point in North America is in this hot spot','Death Valley|Badwater Basin'],['It’s the longest river in the United States','Missouri|Missouri River'],['Missouri and this state each border eight others, the most of any','Tennessee'],['It’s the tallest mountain in the lower 48 states','Mount Whitney|Mt Whitney|Whitney']],
['The Ancient World',['Howard Carter found this young pharaoh’s tomb in 1922','King Tut|Tutankhamun|Tut|Tutankhamen|King Tutankhamun'],['Mount Vesuvius buried this Roman city in the year 79','Pompeii|Pompei'],['Hannibal marched these animals over the Alps','Elephants|Elephant'],['This slab was the key to reading hieroglyphics','Rosetta Stone'],['This king of Babylon is remembered for his code of laws','Hammurabi']],
['Famous Firsts for Women',['She was the first woman to fly solo across the Atlantic','Amelia Earhart|Earhart'],['She was the first person to win two Nobel Prizes','Marie Curie|Curie|Madame Curie'],['She was the first American woman in space','Sally Ride|Ride'],['She was Britain’s first female prime minister','Margaret Thatcher|Thatcher'],['She was the first woman on the US Supreme Court','Sandra Day O’Connor|O’Connor|Sandra O’Connor']],
['Art Class',['He painted The Starry Night','Vincent van Gogh|Van Gogh'],['The Mona Lisa hangs in this museum','Louvre'],['He painted melting clocks','Salvador Dalí|Dali|Salvador Dali'],['He painted about 250 pictures of his water lilies','Claude Monet|Monet'],['He painted American Gothic, the one with the pitchfork','Grant Wood']],
['The Periodic Table',['Its symbol is Au','Gold'],['It’s the lightest element','Hydrogen'],['It’s the only metal that’s liquid at room temperature','Mercury|Quicksilver'],['Its symbol is K','Potassium'],['Its symbol is W, and it was used in light bulb filaments','Tungsten|Wolfram']],
['Coffee Shop',['Lattes turn bright green with this powdered tea','Matcha'],['This drink’s name is just the Italian word for milk','Latte'],['It’s espresso with hot water added','Americano|Cafe Americano|Caffe Americano'],['This country grows more coffee than any other','Brazil'],['This drink’s name means “stained” or “marked” in Italian','Macchiato']],
['Say Cheese',['This crumbly cheese goes on a Greek salad','Feta'],['Italians make the classic version of this pizza cheese from buffalo milk','Mozzarella'],['This cheese is named for an English village with a famous gorge','Cheddar'],['This soft cheese goes in tiramisu','Mascarpone'],['This French blue cheese ages in the caves of one small village','Roquefort']],
['At the Bakery',['This flaky French pastry is shaped like a crescent','Croissant'],['New Orleans buries these fried pastries in powdered sugar','Beignets|Beignet'],['It’s layers of phyllo, chopped nuts and honey','Baklava'],['This braided bread is a Jewish tradition on the Sabbath','Challah|Hallah'],['This cream-filled pastry’s name is French for “lightning”','Éclair|Eclair']],
['On Broadway',['It’s the story of the witches of Oz before Dorothy','Wicked'],['He wrote Hamilton','Lin-Manuel Miranda|Miranda|Lin Manuel Miranda'],['Jean Valjean steals a loaf of bread in this musical','Les Misérables|Les Mis|Les Miserables|Les Miz'],['This musical measures a year as 525,600 minutes','Rent'],['He’s the milkman in Fiddler on the Roof','Tevye|Tevya']],
['Country Music',['He has friends in low places','Garth Brooks|Garth'],['He sang The Gambler','Kenny Rogers'],['She was the Coal Miner’s Daughter','Loretta Lynn'],['She sang Crazy, written by a young Willie Nelson','Patsy Cline'],['Known as the King of Country, he has 60 number one hits','George Strait']],
['The 80s',['A Hungarian professor invented this colorful twisting puzzle','Rubik’s Cube|Rubiks|Rubix Cube|Rubik Cube'],['It came down in Germany in 1989','Berlin Wall'],['The Miracle on Ice was a US hockey win over this country','Soviet Union|USSR|Russia'],['All of America wondered who shot this man on Dallas','J.R. Ewing|JR Ewing|JR|J R'],['Their song was the first video ever played on MTV','The Buggles|Buggles']],
['The 2000s',['Nintendo got grandparents bowling in the living room with this console','Wii|Nintendo Wii'],['She was the first winner of American Idol','Kelly Clarkson'],['This website’s first video was shot at the zoo in 2005','YouTube|You Tube'],['She’s the girl who falls for a vampire in Twilight','Bella Swan|Bella'],['He landed a jet on the Hudson River','Sully Sullenberger|Sully|Sullenberger|Chesley Sullenberger|Captain Sully']],
['Football',['He has won seven Super Bowls, more than any team','Tom Brady|Brady'],['A safety is worth this many points','2|Two'],['This trophy goes to the best player in college football','Heisman|Heisman Trophy'],['The Falcons lost a 28–3 Super Bowl lead to this team','New England Patriots|Patriots|New England'],['In 1972, they had the NFL’s only perfect season','Miami Dolphins|Dolphins|Miami']],
['Take Me Out to the Ball Game',['He broke the color barrier in the major leagues in 1947','Jackie Robinson'],['This Brave broke Babe Ruth’s home run record in 1974','Hank Aaron|Henry Aaron'],['The letter K on a scorecard means this','Strikeout|Strike out'],['It’s the nickname of the left field wall at Fenway Park','Green Monster'],['He pitched the only perfect game in World Series history','Don Larsen|Larsen|Larson|Don Larson']],
['Winter Sports',['Cool Runnings is about this country’s bobsled team','Jamaica'],['Axels, Lutzes and salchows are jumps in this sport','Figure skating|Ice skating|Skating'],['Biathlon is cross-country skiing plus this','Shooting|Rifle shooting|Target shooting'],['Riders slide on their backs, feet first, in this sport','Luge'],['Riders slide on their stomachs, head first, in this sport','Skeleton']],
['Saturday Morning Cartoons',['It’s the name of the van on Scooby-Doo','Mystery Machine'],['SpongeBob lives in this town','Bikini Bottom'],['Wile E. Coyote orders everything from this company','Acme|Acme Corporation'],['Phineas and Ferb’s pet platypus has this name','Perry|Perry the Platypus|Agent P'],['He’s the Flintstones’ pet dinosaur','Dino']],
['Science Fiction',['It’s Han Solo’s ship','Millennium Falcon'],['Spock is half human and half this','Vulcan'],['Luke Skywalker grew up on this planet','Tatooine'],['Doctor Who travels in this police box','TARDIS'],['In The Hitchhiker’s Guide to the Galaxy, it’s the answer to everything','42|Forty two']],
['Fantasy Worlds',['She’s Harry Potter’s owl','Hedwig'],['He’s Frodo’s gardener and best friend','Samwise Gamgee|Sam|Samwise|Sam Gamgee'],['He wrote the Narnia books','C.S. Lewis|CS Lewis|Lewis|C S Lewis'],['The badger is the mascot of this Hogwarts house','Hufflepuff'],['He’s the dragon in The Hobbit','Smaug']],
['Whodunit?',['He’s Sherlock Holmes’s roommate and partner','Dr. Watson|Watson|John Watson|Doctor Watson'],['He wrote The Raven','Edgar Allan Poe|Poe'],['He’s Sherlock Holmes’s archenemy','Moriarty|Professor Moriarty|James Moriarty'],['He’s Agatha Christie’s Belgian detective','Hercule Poirot|Poirot'],['She solved crimes on Murder, She Wrote','Jessica Fletcher|Fletcher|J.B. Fletcher']],
['Shakespeare',['He’s the prince of Denmark','Hamlet'],['She tries to scrub away a spot of blood in her sleep','Lady Macbeth|Macbeth'],['Caesar was told to beware the ides of this month','March'],['It’s Juliet’s last name','Capulet'],['He demands a pound of flesh in The Merchant of Venice','Shylock']],
['In the Garden',['The Netherlands is famous for this spring flower','Tulip|Tulips'],['Plants turn sunlight into food with this process','Photosynthesis'],['It’s known as the vine that ate the South','Kudzu'],['It’s the part of a flower that makes pollen','Stamen|Anther'],['Vanilla comes from this kind of flower','Orchid|Orchids']],
['Bugs',['Insects have this many legs','6|Six'],['These orange butterflies fly to Mexico for the winter','Monarch|Monarchs|Monarch butterflies|Monarch butterfly'],['Lyme disease comes from the bite of this','Tick|Ticks|Deer tick'],['Some of these noisy bugs come out only every 17 years','Cicada|Cicadas'],['It’s the study of insects','Entomology']],
['Down on the Farm',['It’s a baby goat','Kid'],['It’s a grown female horse','Mare'],['It’s a young cow that hasn’t had a calf yet','Heifer'],['It’s a male raised for beef, not for breeding','Steer|Bullock'],['It’s a baby turkey','Poult']],
['Dinosaurs',['It had three horns','Triceratops'],['It had big plates down its back and spikes on its tail','Stegosaurus'],['The scientists in Jurassic Park found dinosaur DNA in this hardened tree sap','Amber'],['Its name is Latin for “swift thief”','Velociraptor'],['The dinosaurs died out at the end of this period','Cretaceous|Cretaceous period']],
['The Doctor Is In',['This doctor treats your skin','Dermatologist'],['This doctor treats your heart','Cardiologist'],['Alexander Fleming discovered this antibiotic in 1928','Penicillin'],['It’s the blood type that almost anyone can receive','O negative|O neg|Type O negative|O minus'],['It’s the medical word for being nearsighted','Myopia']],
['The Spice Rack',['It’s the chemical name for table salt','Sodium chloride'],['This root gives curry powder its yellow color','Turmeric|Tumeric'],['Cinnamon comes from this part of a tree','Bark'],['The same plant gives us cilantro and this spice','Coriander'],['This pretty, pointed spice tastes like licorice','Star anise|Anise']],
['Food Around the World',['Kimchi comes from this country','Korea|South Korea'],['Pho comes from this country','Vietnam'],['It’s thin slices of raw fish served without rice','Sashimi'],['Poutine is fries, gravy and this','Cheese curds|Curds|Cheese'],['It’s a Greek pie made with spinach','Spanakopita']],
['Latin Lesson',['“Carpe diem” means to seize this','Day'],['“E pluribus unum” means “out of many,” this','One|1'],['“Ad nauseam” means to go on until you feel this way','Sick|Nauseous|Nauseated|Nausea|Queasy'],['The Marines’ motto, “Semper fidelis,” means always this','Faithful|Loyal'],['“Caveat emptor” warns this person to beware','Buyer|Customer']],
['French Class',['“Merci” means this','Thank you|Thanks'],['“Fromage” is this food','Cheese'],['“Chapeau” is this piece of clothing','Hat'],['“Bibliothèque” is this place','Library'],['“Pamplemousse” is this fruit','Grapefruit']],
['Same Backward and Forward',['It’s 12 p.m.','Noon'],['You paddle this narrow boat','Kayak'],['It means perfectly flat','Level'],['It’s the part of a helicopter that spins','Rotor'],['It’s a core belief or principle','Tenet']],
['All the -Ologies',['It’s the study of living things','Biology'],['It’s the study of horoscopes and star signs','Astrology'],['It’s the study of earthquakes','Seismology'],['It’s the study of birds','Ornithology'],['It’s the study of handwriting','Graphology']],
['It Starts With Z',['This green squash often turns into bread','Zucchini'],['It’s the colorful outer peel of a lemon','Zest'],['It’s the largest city in Switzerland','Zurich'],['The Hindenburg was this kind of airship','Zeppelin'],['It’s a word for a gentle breeze','Zephyr']],
['Big Business',['This shoe company is named for the Greek goddess of victory','Nike'],['The company behind Michelin stars makes these','Tires|Tire'],['This company was first called BackRub','Google'],['Nintendo got its start in 1889 making these','Playing cards|Cards|Hanafuda cards|Hanafuda'],['The WD in WD-40 stands for “water” and this','Displacement|Displacing']],
['On the Road',['This company makes the Beetle','Volkswagen|VW'],['This car’s logo is a prancing horse','Ferrari'],['James Bond famously drives this British brand','Aston Martin'],['The stars in this car company’s logo are the Pleiades','Subaru'],['It’s the name for doors like the DeLorean’s, which open upward like a bird','Gull-wing|Gullwing|Gull wing']],
['Planes, Trains and Boats',['For most of this century, the world’s busiest airport has been in this city','Atlanta'],['Trains run under the sea from England to France in this tunnel','Channel Tunnel|Chunnel|The Chunnel|English Channel Tunnel'],['This jet flew from New York to London in about three hours','Concorde|Concord'],['An airplane’s black box is actually this color','Orange'],['It was Charles Lindbergh’s plane','Spirit of St. Louis|Spirit of Saint Louis']],
['Famous Speeches',['Patrick Henry said to give him liberty or give him this','Death'],['He told Americans to “ask not what your country can do for you”','John F. Kennedy|Kennedy|JFK|John Kennedy'],['Franklin Roosevelt said it’s the only thing we should be afraid of','Fear itself|Fear'],['He told Mr. Gorbachev to tear down this wall','Ronald Reagan|Reagan'],['“Four score and seven years” is this many years','87|Eighty seven']],
['Government 101',['The Supreme Court has this many justices','9|Nine'],['The US Senate has this many members','100|One hundred'],['You have to be at least this old to be president','35|Thirty five'],['The House of Representatives has this many voting members','435'],['The Constitution has this many amendments','27|Twenty seven']],
['World History',['Nelson Mandela was president of this country','South Africa'],['It was Napoleon’s final defeat','Waterloo|Battle of Waterloo'],['Crowds stormed this Paris prison in 1789','Bastille'],['This archduke’s assassination set off World War I','Franz Ferdinand|Archduke Franz Ferdinand|Ferdinand'],['The treaty that ended World War I was signed at this French palace','Versailles|Palace of Versailles']],
['The Toy Box',['This metal spring walks down stairs','Slinky'],['You turn two white knobs to draw on this red toy','Etch A Sketch|Etch-a-Sketch|Etchasketch'],['It was the first toy advertised on TV','Mr. Potato Head|Mr Potato Head|Potato Head|Mister Potato Head'],['It’s Barbie’s last name','Roberts'],['Play-Doh was first sold to clean this','Wallpaper']],
['Science Class',['It’s the powerhouse of the cell','Mitochondria|Mitochondrion'],['It’s the hardest natural material','Diamond|Diamonds'],['It makes up most of the air you breathe','Nitrogen'],['It’s the type of rock that forms when lava cools','Igneous|Igneous rock'],['Litmus paper turns this color in acid','Red']]
];
const FINALS=[
['US States','It’s the only state you can type using just one row of a keyboard','Alaska'],
['US States','It’s the only state name with just one syllable','Maine'],
['Countries','Counting its overseas territories, this country has the most time zones','France'],
['Movies','This 1959 movie was the first to win 11 Oscars','Ben-Hur|Ben Hur|Benhur'],
['US Presidents','He was the first US president born in a hospital','Jimmy Carter|Carter'],
['Famous Brands','This toy company’s name comes from Danish words for “play well”','LEGO|Legos'],
['Science','It’s the only letter that isn’t anywhere on the periodic table','J'],
['In the Kitchen','An engineer thought of it after radar equipment melted the candy in his pocket','Microwave|Microwave oven'],
['Geography','It’s the only continent with land in all four hemispheres','Africa'],
['Animals','It shares Australia’s coat of arms with the emu','Kangaroo|Red kangaroo'],
['Space Food','John Glenn squeezed this fruit snack from a tube in orbit in 1962','Applesauce|Apple sauce'],
['The Olympics','In 2012, it became the first city to host the Summer Games three times','London'],
['Words','It’s the name for the dot over a lowercase i','Tittle'],
['Famous Firsts','In 1893, it became the first country to let women vote in national elections','New Zealand'],
['Shakespeare','One of his most famous stage directions, “Exit, pursued by a bear,” is in this play','The Winter’s Tale|Winters Tale|A Winter’s Tale'],
['Word Origins','The Greek word behind this place to exercise meant “to train naked”','Gymnasium|Gym'],
['South America','Ecuador and this country are the only two on the continent that don’t border Brazil','Chile'],
['US Presidents','He’s the only president to hold a patent','Abraham Lincoln|Lincoln|Abe Lincoln'],
['Animated Movies','In 1937, it became Disney’s first full-length animated movie','Snow White and the Seven Dwarfs|Snow White|Snow White and the Seven Dwarves'],
['The Planets','It’s the planet that spins tipped over on its side','Uranus'],
['Birds','It’s the only bird that can truly fly backward','Hummingbird|Hummingbirds'],
['Food','Pots of this from ancient tombs were still good to eat after thousands of years','Honey'],
['Languages','It has more native speakers than any other language','Mandarin|Mandarin Chinese|Chinese'],
['US Cities','It was the first US capital under the Constitution','New York City|New York|NYC'],
['American Money','In 1979, she became the first real woman on a circulating US coin','Susan B. Anthony|Susan Anthony|Anthony'],
['Opening Lines','This novel begins, “Call me Ishmael”','Moby-Dick|Moby Dick'],
['Space Pioneers','The first animal to orbit Earth was this kind of animal','Dog|Dogs'],
['The Human Body','It’s the only internal organ that can regrow after part of it is removed','Liver'],
['Small Places','It’s the smallest country in the world','Vatican City|Vatican|The Vatican'],
['The World Cup','It’s the only country that has played in every men’s World Cup','Brazil']
];
const VALS=[100,200,300,400,500];
function apart(a,b){let d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const e=[i];for(let j=1;j<=b.length;j++)e[j]=Math.min(d[j]+1,e[j-1]+1,d[j-1]+(a[i-1]!==b[j-1]));d=e}return d[b.length]}
/** Is this typed answer right? Forgives “what is”, small typos and missing “the”, but not a wrong number. */
function answered(text,key){
  const clean=s=>norm(s).replace(/^(whats|whos|wheres|(what|who|where|when) (is|are|was|were)) /,'').replace(/^(the|a|an) /,'').replace(/^(it is|its) /,'').replace(/^(the|a|an) /,''),t=clean(text);
  if(!t)return false;
  return key.split('|').some(k=>{const a=clean(k);if(a===t||a.replace(/ /g,'')===t.replace(/ /g,''))return true;if(/\d/.test(a+t)||a.length<5)return false;return apart(a,t)<=(a.length>=10?2:1)});
}
const bucks=n=>(n<0?'−$':'$')+Math.abs(n).toLocaleString('en-US');
GAMES.board={
  name:'Buzz Board',min:2,blurb:'Pick a clue and buzz in first',counts:'answer',
  begin(g){inn(g).forEach(p=>p.cash=0);g.pickr=pick(inn(g)).id;this.board(g,1)},
  board(g,r){
    g.half=r;g.cats=[];while(g.cats.length<5){const i=deck('board-2',CLUES.length);if(!g.cats.includes(i))g.cats.push(i)}
    g.gone=g.cats.map(()=>[0,0,0,0,0]);g.dbl=[];while(g.dbl.length<r){const k=`${rnd(5)}-${2+rnd(3)}`;if(!g.dbl.includes(k)&&!g.dbl.some(d=>d[0]===k[0]))g.dbl.push(k)}
    if(r===2){const low=inn(g).slice().sort((a,b)=>a.cash-b.cash)[0];g.pickr=low.id}this.choose(g)
  },
  choose(g){g.cur=null;g.who=null;g.tries=[];if(g.gone.every(c=>c.every(x=>x))){g.half===1?go(g,'break'):this.last(g);return}
    if(!byId(g,g.pickr))g.pickr=(here(g)[0]||inn(g)[0]).id;go(g,'board')},
  worth:g=>VALS[g.cur[1]]*g.half,clue:g=>CLUES[g.cats[g.cur[0]]][g.cur[1]+1],
  most:(g,p)=>Math.max(p.cash,500*g.half),
  open(g,c,r){g.cur=[c,r];g.gone[c][r]=1;g.tries=[];g.out=[];g.amt=this.worth(g);if(g.dbl.includes(c+'-'+r)){g.who=g.pickr;go(g,'wager');g.until=NOW()+25000}
    else{go(g,'read');g.until=NOW()+1400+this.clue(g)[0].length*45}},
  buzzers(g){if(inn(g).some(p=>!g.out.includes(p.id)&&isHere(p))){go(g,'buzz');g.until=NOW()+10000}else this.show(g)},
  toAnswer(g,id,ms){g.who=id;const p=byId(g,id);if(p)p.draft='';go(g,'answer');g.until=NOW()+ms},
  judge(g,text){
    const p=byId(g,g.who);if(!p){this.show(g);return 'tick'}
    const ok=answered(text,this.clue(g)[1]),dd=g.dbl.includes(g.cur.join('-'));g.tries.push({id:p.id,ans:String(text||'').slice(0,40),ok,amt:g.amt});p.cash+=ok?g.amt:-g.amt;g.out.push(p.id);
    if(ok){g.pickr=p.id;this.show(g);return 'good'}
    if(dd)this.show(g);else this.buzzers(g);return 'bad'
  },
  show(g){go(g,'show');g.until=NOW()+12000},
  last(g){let i=deck('final-2',FINALS.length);g.fin=i;g.tries=[];inn(g).forEach(p=>{p.bet=null;p.ans=null;p.draft=''});go(g,'stake');g.until=NOW()+30000},
  wagers(g,p){const m=this.most(g,p);return [...new Set([0,.25,.5,.75,1].map(k=>Math.round(m*k/50)*50))].filter(x=>x||g.phase==='stake')},
  act(g,p,m){
    if(m.n!==g.n)return;
    if(m.t==='tile'&&g.phase==='board'&&p.id===g.pickr){const c=Math.floor(m.k/5),r=m.k%5;if(g.gone[c]&&g.gone[c][r]===0){this.open(g,c,r);return g.phase==='wager'?'win':'play'}}
    if(m.t==='wager'&&g.phase==='wager'&&p.id===g.who){const w=this.wagers(g,p)[m.k];if(w){g.amt=w;this.toAnswer(g,p.id,35000);return 'play'}}
    if(m.t==='buzz'&&g.phase==='buzz'&&!g.out.includes(p.id)){this.toAnswer(g,p.id,20000);return 'play'}
    if(m.t==='draft'&&(g.phase==='answer'&&p.id===g.who||g.phase==='final'&&!p.yes)){p.draft=String(m.val||'').slice(0,40);return}
    if(m.t==='answer'&&g.phase==='answer'&&p.id===g.who&&typeof m.val==='string')return this.judge(g,m.val);
    if(m.t==='count'&&['show','fdone'].includes(g.phase)){const t=g.tries[m.k];if(t&&!t.ok&&t.ans&&t.id!==p.id){t.ok=true;const q=byId(g,t.id);if(q){q.cash+=t.amt*2;if(g.phase==='show'&&g.tries.filter(x=>x.ok).length===1)g.pickr=q.id}return 'good'}return}
    if(m.t==='next'&&g.phase==='show'){this.choose(g);return 'tick'}
    if(g.phase==='break'&&m.t==='go'){this.board(g,2);return 'win'}
    if(g.phase==='break'&&m.t==='last'){this.last(g);return 'win'}
    if(g.phase==='stake'&&m.t==='wager'&&!p.yes){const w=this.wagers(g,p)[m.k];if(w!==undefined){p.bet=w;p.yes=true;return 'tick'}}
    if(g.phase==='final'&&m.t==='answer'&&!p.yes&&typeof m.val==='string'){p.ans=m.val.slice(0,40);p.yes=true;return 'tick'}
    if(g.phase==='fdone'&&m.t==='next'){go(g,'over');return 'win'}
  },
  skip(g){
    if(g.phase==='board'){const open=g.gone.flatMap((c,i)=>c.map((x,r)=>x?null:[i,r])).filter(Boolean);this.open(g,...pick(open))}
    else if(['read','buzz','answer','wager'].includes(g.phase))this.show(g);else if(g.phase==='show')this.choose(g);else if(g.phase==='stake'||g.phase==='final')g.until=0;
  },
  dropped(g){if(!byId(g,g.pickr))g.pickr=(here(g)[0]||inn(g)[0]).id;if(['answer','wager'].includes(g.phase)&&!byId(g,g.who))this.show(g)},
  tick(g){
    const late=NOW()>g.until;
    if(g.phase==='board'){const b=byId(g,g.pickr);if(b&&!isHere(b)&&here(g).length){g.pickr=here(g)[0].id;return 'tick'}}
    if(g.phase==='read'&&late){go(g,'buzz');g.until=NOW()+12000;return 'tick'}
    if(g.phase==='buzz'&&late){this.show(g);return 'bad'}
    if(g.phase==='wager'&&late){g.amt=this.worth(g);this.toAnswer(g,g.who,35000);return 'play'}
    if(g.phase==='answer'&&NOW()>g.until+600){const p=byId(g,g.who);return this.judge(g,p?p.draft:'')}
    if(g.phase==='show'&&late){this.choose(g);return 'tick'}
    if(g.phase==='stake'&&(allYes(g)||late)){inn(g).forEach(p=>{if(p.bet===null)p.bet=0});go(g,'final');g.until=NOW()+45000;return 'play'}
    if(g.phase==='final'&&(allYes(g)||NOW()>g.until+600)){const key=FINALS[g.fin][2];g.tries=inn(g).slice().sort((a,b)=>a.cash-b.cash).map(p=>{const ans=p.ans===null?p.draft||'':p.ans;return {id:p.id,ans,ok:answered(ans,key),amt:p.bet}});g.step=0;go(g,'freveal');g.until=NOW()+2500;return 'play'}
    if(g.phase==='freveal'&&late){const t=g.tries[g.step];if(!t){go(g,'fdone');return 'tick'}const p=byId(g,t.id);if(p)p.cash+=t.ok?t.amt:-t.amt;g.step++;g.until=NOW()+3200;return t.ok?'good':'bad'}
  },
  view(g,p){
    const ph=g.phase,b=byId(g,g.pickr)||{},w=byId(g,g.who)||{},fin=['stake','final','freveal','fdone'].includes(ph),live=g.cur&&!fin;
    return {cash:p.cash,mine:ph==='board'&&p.id===g.pickr,me:p.id===g.who,who:ph==='board'?b.name:w.name,half:g.half,left:g.until-NOW(),yes:p.yes,
      cats:ph==='board'&&p.id===g.pickr?g.cats.map((c,i)=>[CLUES[c][0],g.gone[i]]):null,
      cat:fin?FINALS[g.fin][0]:live?CLUES[g.cats[g.cur[0]]][0]:'',q:ph==='final'?FINALS[g.fin][1]:live&&ph!=='wager'?this.clue(g)[0]:'',amt:g.amt,
      out:live&&(g.out||[]).includes(p.id),wagers:ph==='stake'||ph==='wager'&&p.id===g.who?this.wagers(g,p):null,bet:p.bet,ans:p.ans,
      right:ph==='show'?this.clue(g)[1].split('|')[0]:ph==='fdone'?FINALS[g.fin][2].split('|')[0]:'',
      tries:['show','fdone'].includes(ph)?g.tries.map((t,k)=>({k,name:(byId(g,t.id)||{}).name||'',me:t.id===p.id,ans:t.ans,ok:t.ok,amt:t.amt})):[],
      rows:ph==='over'?ranked(g,'cash',q=>bucks(q.cash)):null,note:ph==='over'?winner(g,'cash'):''};
  },
  side:g=>g.phase==='over'?'':['stake','final','freveal','fdone'].includes(g.phase)?'The last clue':g.half===2?'Round 2: double money':'Round 1',
  seat:(g,p)=>`<b class="${p.cash<0?'neg':''}">${bucks(p.cash)}</b>`,
  tv(g){
    const ph=g.phase,nm=id=>esc((byId(g,id)||{}).name||'');
    if(ph==='over')return overTv(g,winner(g,'cash'),ranked(g,'cash',p=>bucks(p.cash)));
    if(ph==='board')return `<div class="qb">${g.cats.map(c=>`<b>${esc(CLUES[c][0])}</b>`).join('')}${VALS.map((v,r)=>g.cats.map((_,c)=>`<i class="${g.gone[c][r]?'off':''}">${g.gone[c][r]?'':'$'+v*g.half}</i>`).join('')).join('')}</div><p class="msg qbm">${nm(g.pickr)} picks</p>`;
    if(ph==='break')return `<p class="big">Round 1 is done</p><p class="msg">Play a second board for double money, or jump to the last clue?</p>`;
    if(ph==='wager')return `<p class="stamp yes">Double Down</p><p class="msg">Only ${nm(g.who)} can answer this one, and picks what it’s worth</p>`;
    if(ph==='stake')return `<p class="msg soft">The last clue is about</p><p class="big">${esc(FINALS[g.fin][0])}</p><p class="msg">Everyone bets in secret, then everyone answers</p>`;
    if(ph==='final')return `<p class="msg soft">${esc(FINALS[g.fin][0])}</p><p class="big quest">${esc(FINALS[g.fin][1])}</p><p class="count" data-until="${g.until}"></p>`;
    if(ph==='freveal'||ph==='fdone')return `<p class="msg">${esc(FINALS[g.fin][1])}</p><p class="big reveal">${esc(FINALS[g.fin][2].split('|')[0])}</p>${this.said(g,ph==='fdone'?g.tries:g.tries.slice(0,g.step))}`;
    const c=this.clue(g),t=g.tries[g.tries.length-1];
    return `<p class="msg soft">${esc(CLUES[g.cats[g.cur[0]]][0])} for ${bucks(g.amt)}</p><p class="big quest">${esc(c[0])}</p>${
      ph==='show'?`<p class="big reveal">${esc(c[1].split('|')[0])}</p>${this.said(g,g.tries)}`:
      ph==='answer'?`<p class="msg"><b>${nm(g.who)}</b> is answering</p><p class="count" data-until="${g.until}"></p>`:
      ph==='buzz'?`${this.said(g,g.tries)}<p class="msg buzznow">Buzz in!</p>`:`<p class="msg soft">Get ready to buzz</p>`}`;
  },
  said:(g,tries)=>tries.length?`<div class="names mid said">${tries.map(t=>`<span class="${t.ok?'ok':'no'}">${esc((byId(g,t.id)||{}).name||'')}: ${t.ans?esc(t.ans):'no answer'} <b>${t.ok?'+':'−'}$${t.amt.toLocaleString('en-US')}</b></span>`).join('')}</div>`:''
};
function quizPhone(v,local,{btn,wait,next,over}){
  const top=v.q?`<p class="soft">${esc(v.cat)}${v.amt&&v.phase!=='final'?` for ${bucks(v.amt)}`:''}</p><h2 class="q">${esc(v.q)}</h2>`:'',
    type=`<div class="full"><input type="text" id="answer" aria-label="Your answer" placeholder="Your answer" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">${btn('answer','That’s my answer','data-send')}</div>`,
    bets=()=>`<div class="full">${v.wagers.map((w,k)=>btn('wager',w?bucks(w):'Bet nothing',`data-k="${k}" class="${w?'':'alt'}"`)).join('')}</div>`,
    said=()=>v.tries.map(t=>`<div class="vote"><p>${t.me?'You':esc(t.name)}: <b>${t.ans?esc(t.ans):'no answer'}</b> ${t.ok?'+':'−'}$${t.amt.toLocaleString('en-US')}</p>${!t.ok&&t.ans&&!t.me?btn('count','That should count',`class="alt" data-k="${t.k}"`):''}</div>`).join('');
  return {board:{
    board:()=>v.mine?`<h2>Your pick</h2><div class="full tiles">${v.cats.map(([n,gone],c)=>`<p>${esc(n)}</p><div>${VALS.map((x,r)=>`<button data-t="tile" data-k="${c*5+r}" ${gone[r]?'disabled':''}>${gone[r]?'':'$'+x*v.half}</button>`).join('')}</div>`).join('')}</div>`:`<h2>${esc(v.who)} is picking</h2><p class="soft">Get your thumb ready.</p><p class="big">${bucks(v.cash)}</p>`,
    wager:()=>v.me?`<h2>Double Down</h2><p class="soft">Only you can answer this one. It’s about ${esc(v.cat)}. How much will you bet?</p>${bets()}`:`<h2>${esc(v.who)} found Double Down</h2><p class="soft">Only they can answer this one.</p>`,
    read:()=>`${top}${v.out?'':btn('buzz','Wait for it','class="stop buzz" disabled')}`,
    buzz:()=>`${top}${v.out?'<p class="soft">You already had a try at this one.</p>':btn('buzz','Buzz','class="stop buzz"')}`,
    answer:()=>v.me?`<p class="lead"><span data-until="${local.until}"></span> seconds</p>${top}${type}`:`${top}<p class="soft">${esc(v.who)} is answering.</p>`,
    show:()=>`<h2>${esc(v.right)}</h2><div class="full">${said()||'<p class="soft">Nobody got that one.</p>'}${next('Next clue')}</div>`,
    break:()=>`<h2>Round 1 is done</h2><p class="soft">You have ${bucks(v.cash)}.</p>${btn('go','Play round 2 for double money')}${btn('last','Skip to the last clue','class="alt"')}`,
    stake:()=>v.yes?`<h2>You bet ${bucks(v.bet)}</h2>${wait('Waiting for the others')}`:`<p class="lead"><span data-until="${local.until}"></span> seconds, you have ${bucks(v.cash)}</p><h2>The last clue is about ${esc(v.cat)}</h2><p class="soft">Right wins your bet. Wrong loses it.</p>${bets()}`,
    final:()=>v.yes?`<h2>Answer’s in</h2><p>${esc(v.ans)}</p>${wait('Waiting for the others')}`:`<p class="lead"><span data-until="${local.until}"></span> seconds, ${bucks(v.bet)} on the line</p>${top}${type}`,
    freveal:()=>'<h2>Watch the TV</h2>',
    fdone:()=>`<h2>${esc(v.right)}</h2><div class="full">${said()}${next('See the winner')}</div>`,over}};
}

/**
 * TACO, the Brazilian food composition table (NEPA, UNICAMP, 4th edition), per 100 g.
 * One food per line: English, Portuguese, kcal, protein, carbs, fat, added sugar, fibre (g), calcium (mg), iron (mg).
 * TACO does not list sugar. It is filled in for foods that are nearly all sugar. A number after ~ is our own estimate, from the carbs and
 * the usual recipe, without the sugar that comes with fruit and milk. Blank means that none is added.
 * Six foods are left out because the table has no numbers for them, and the everyday ones are in foods.ts.
 */
export const TACO = `
Rice, brown, raw|Arroz, integral, cru|360|7.3|77.5|1.9||4.8|8|0.9
Rice, type 1, raw|Arroz, tipo 1, cru|358|7.2|78.8|0.3||1.6|4|0.7
Rice, type 2, cooked|Arroz, tipo 2, cozido|130|2.6|28.2|0.4||1.1|3|0.1
Rice, type 2, raw|Arroz, tipo 2, cru|358|7.2|78.9|0.3||1.7|5|0.6
Biscuit, sweet, cornstarch|Biscoito, doce, maisena|443|8.1|75.2|12|~22|2.1|54|1.8
Biscuit, sweet, chocolate filled|Biscoito, doce, recheado com chocolate|472|6.4|70.5|19.6|~38|3|27|2.3
Biscuit, sweet, strawberry filled|Biscoito, doce, recheado com morango|471|5.7|71|19.6|~40|1.5|36|1.5
Biscuit, sweet, wafer, chocolate filled|Biscoito, doce, wafer, recheado de chocolate|502|5.6|67.5|24.7|~40|1.8|23|2.4
Biscuit, sweet, wafer, strawberry filled|Biscoito, doce, wafer, recheado de morango|513|4.5|67.4|26.4|~42|0.8|14|1.1
Biscuit, savoury, cream cracker|Biscoito, salgado, cream cracker|432|10.1|68.7|14.4||2.5|20|2.2
Cake, mix|Bolo, mistura para|419|6.2|84.7|6.1|~43|1.7|59|1.2
Cake, ready, cassava|Bolo, pronto, aipim|324|4.4|47.9|12.7|~25|0.7|85|0.5
Cake, ready, chocolate|Bolo, pronto, chocolate|410|6.2|54.7|18.5|~32|1.4|75|2.1
Cake, ready, coconut|Bolo, pronto, coco|333|5.7|52.3|11.3|~28|1.1|57|0.8
Cake, ready, corn|Bolo, pronto, milho|311|4.8|45.1|12.4|~24|0.7|83|0.7
Hominy, white, raw|Canjica, branca, crua|358|7.2|78.1|1||5.5|2|0.3
Hominy, with whole milk|Canjica, com leite integral|112|2.4|23.6|1.2|~8|1.2|43|0.1
Cereals, corn, flakes, salted|Cereais, milho, flocos, com sal|370|7.3|80.8|1.6||5.3|2|0.5
Cereals, corn, flakes, unsalted|Cereais, milho, flocos, sem sal|363|6.9|80.4|1.2||1.8|2|1.7
Cereals, porridge, corn, for children|Cereais, mingau, milho, infantil|394|6.4|87.3|1.1|~30|3.2|219|3
Cereals, smoothie mix, wheat, barley and oats|Cereais, mistura para vitamina, trigo, cevada e aveia|381|8.9|81.6|2.1|~35|5|584|12.6
Breakfast cereal, corn|Cereal matinal, milho|365|7.2|83.8|1|~9|4.1|143|3.1
Breakfast cereal, corn, sugar|Cereal matinal, milho, açúcar|377|4.7|88.8|0.7|~37|2.1|56|3.9
Cream of rice, powder|Creme de arroz, pó|386|7|83.9|1.2||1.1|7|0.6
Corn cream, powder|Creme de milho, pó|333|4.8|86.1|1.6||3.7|323|4.3
Curau (corn custard), sweetcorn|Curau, milho verde|78|2.4|13.9|1.6|~5|0.5|53|0.4
Curau (corn custard), sweetcorn, mix|Curau, milho verde, mistura para|402|2.2|79.8|13.4|~45|2.5|31|0.9
Flour, rice, enriched|Farinha, de arroz, enriquecida|363|1.3|85.5|0.3||0.6|1|31.4
Flour, rye, whole|Farinha, de centeio, integral|336|12.5|73.3|1.8||15.5|34|4.7
Flour, corn, yellow|Farinha, de milho, amarela|351|7.2|79.1|1.5||5.5|1|2.3
Flour, breadcrumb|Farinha, de rosca|371|11.4|75.8|1.5||4.8|35|6.7
Flour, wheat|Farinha, de trigo|360|9.8|75.1|1.4||2.3|18|1
Flour, milk, cereal|Farinha, láctea, de cereais|415|11.9|77.8|5.8|~30|1.9|196|8.7
Lasagne, fresh pasta, cooked|Lasanha, massa fresca, cozida|164|5.8|32.5|1.2||1.6|10|1.2
Lasagne, fresh pasta, raw|Lasanha, massa fresca, crua|220|7|45.1|1.3||1.6|17|1.9
Pasta, instant|Macarrão, instantâneo|436|8.8|62.4|17.2||5.6|18|0.8
Pasta, wheat, raw|Macarrão, trigo, cru|371|10|77.9|1.3||2.9|17|0.9
Pasta, wheat, raw, with egg|Macarrão, trigo, cru, com ovos|371|10.3|76.6|2||2.3|19|0.9
Corn, starch, raw|Milho, amido, cru|361|0.6|87.1|0||0.7|1|0.1
Corn, cornmeal, raw|Milho, fubá, cru|353|7.2|78.9|1.9||4.7|3|0.9
Corn, sweetcorn, raw|Milho, verde, cru|138|6.6|28.6|0.6||3.9|2|0.4
Corn, sweetcorn, canned, drained|Milho, verde, enlatado, drenado|98|3.2|17.1|2.4||4.6|2|0.6
Traditional porridge, powder|Mingau tradicional, pó|373|0.6|89.3|0.4|~40|0.9|522|42
Pamonha (corn tamale), block for boiling, pre-cooked|Pamonha, barra para cozimento, pré-cozida|171|2.6|30.7|4.8||2.4|4|0.4
Bread, oat, sliced|Pão, aveia, forma|343|12.4|59.6|5.7||6|109|4.7
Bread, soy|Pão, de soja|309|11.3|56.5|3.6||5.7|90|3.3
Bread, gluten, sliced|Pão, glúten, forma|253|12|44.1|2.7||2.5|156|5.7
Bread, corn, sliced|Pão, milho, forma|292|8.3|56.4|3.1||4.3|78|3
Bread, wheat, kneaded|Pão, trigo, sovado|311|8.4|61.5|2.8||2.4|52|2.3
Pastel (fried pastry), meat, raw|Pastel, de carne, cru|289|10.7|42|8.8||1|17|2
Pastel (fried pastry), meat, fried|Pastel, de carne, frito|388|10.1|43.8|20.1||1|13|2.5
Pastel (fried pastry), cheese, raw|Pastel, de queijo, cru|308|9.9|45.9|9.6||1.1|155|1
Pastel (fried pastry), cheese, fried|Pastel, de queijo, frito|422|8.7|48.1|22.7||0.9|126|1.3
Pastel (fried pastry), dough, raw|Pastel, massa, crua|310|6.9|57.4|5.5||1.4|13|1.1
Pastel (fried pastry), dough, fried|Pastel, massa, frita|570|6|49.3|40.9||1.3|11|1.4
Popcorn, with soybean oil, unsalted|Pipoca, com óleo de soja, sem sal|448|9.9|70.3|15.9||14.3|3|1.2
Polenta, pre-cooked|Polenta, pré-cozida|103|2.3|23.3|0.3||2.4|1|0
Toast, French roll|Torrada, pão francês|377|10.5|74.6|3.3||3.4|19|1.2
Pumpkin, kabocha, cooked|Abóbora, cabotian, cozida|48|1.4|10.8|0.7||2.5|8|0.3
Pumpkin, kabocha, raw|Abóbora, cabotian, crua|39|1.7|8.4|0.5||2.2|18|0.4
Pumpkin, menina brasileira, raw|Abóbora, menina brasileira, crua|14|0.6|3.3|0||1.2|9|0.2
Pumpkin, moranga, raw|Abóbora, moranga, crua|12|1|2.7|0.1||1.7|3|0
Pumpkin, moranga, sautéed|Abóbora, moranga, refogada|29|0.4|6|0.8||1.5|19|0.1
Pumpkin, butternut, raw|Abóbora, pescoço, crua|24|0.7|6.1|0.1||2.3|9|0.3
Courgette, Italian, cooked|Abobrinha, italiana, cozida|15|1.1|3|0.2||1.6|17|0.2
Courgette, Italian, raw|Abobrinha, italiana, crua|19|1.1|4.3|0.1||1.4|15|0.2
Courgette, Italian, sautéed|Abobrinha, italiana, refogada|24|1.1|4.2|0.8||1.4|21|0.4
Courgette, paulista, raw|Abobrinha, paulista, crua|31|0.6|7.9|0.1||2.6|19|0.2
Chard, raw|Acelga, crua|21|1.4|4.6|0.1||1.1|43|0.3
Watercress, raw|Agrião, cru|17|2.7|2.3|0.2||2.1|133|3.1
Celery, raw|Aipo, cru|19|0.8|4.3|0.1||1|65|0.7
Lettuce, iceberg, raw|Alface, americana, crua|9|0.6|1.7|0.1||1|14|0.3
Lettuce, curly, raw|Alface, crespa, crua|11|1.3|1.7|0.2||1.8|38|0.4
Lettuce, butterhead, raw|Alface, lisa, crua|14|1.7|2.4|0.1||2.3|28|0.6
Lettuce, purple, raw|Alface, roxa, crua|13|0.9|2.5|0.2||2|34|2.5
Wild basil, raw|Alfavaca, crua|29|2.7|5.2|0.5||4.1|258|1.3
Garlic, raw|Alho, cru|113|7|23.9|0.2||4.3|14|0.8
Leek, raw|Alho-poró, cru|32|1.4|6.9|0.1||2.5|34|0.6
Wild chicory, raw|Almeirão, cru|18|1.8|3.3|0.2||2.6|19|0.7
Wild chicory, sautéed|Almeirão, refogado|65|1.7|5.7|4.8||3.4|63|1.6
Potato, baroa (arracacha), cooked|Batata, baroa, cozida|80|0.9|18.9|0.2||1.8|12|0.4
Potato, baroa (arracacha), raw|Batata, baroa, crua|101|1|24|0.2||2.1|17|0.3
Potato, sweet, raw|Batata, doce, crua|118|1.3|28.2|0.1||2.6|21|0.4
Potato, fried, crisps, packaged|Batata, frita, tipo chips, industrializada|543|5.6|51.2|36.6||2.5|12|0.7
Potato, white, raw|Batata, inglesa, crua|64|1.8|14.7|0||1.2|4|0.4
Potato, white, fried|Batata, inglesa, frita|267|5|35.6|13.1||8.1|6|0.4
Potato, white, sautéed|Batata, inglesa, sauté|68|1.3|14.1|0.9||1.4|4|0.3
Aubergine, cooked|Berinjela, cozida|19|0.7|4.5|0.1||2.5|11|0.2
Aubergine, raw|Berinjela, crua|20|1.2|4.4|0.1||2.9|9|0.2
Beetroot, cooked|Beterraba, cozida|32|1.3|7.2|0.1||1.9|15|0.2
Beetroot, raw|Beterraba, crua|49|1.9|11.1|0.1||3.4|18|0.3
Biscuit, sweet cassava starch|Biscoito, polvilho doce|438|1.3|80.5|12.2||1.2|30|1.8
Broccoli, raw|Brócolis, cru|25|3.6|4|0.3||2.9|86|0.6
Yam (cará), cooked|Cará, cozido|78|1.5|18.9|0.1||2.6|5|0.3
Yam (cará), raw|Cará, cru|96|2.3|23|0.1||7.3|4|0.2
Amaranth greens, raw|Caruru, cru|34|3.2|6|0.6||4.5|455|4.5
Catalogna chicory, raw|Catalonha, crua|24|1.9|4.8|0.3||2|57|3.1
Catalogna chicory, sautéed|Catalonha, refogada|63|2|4.8|4.8||3.7|63|1.2
Onion, raw|Cebola, crua|39|1.7|8.9|0.1||2.2|14|0.2
Spring onion, raw|Cebolinha, crua|20|1.9|3.4|0.4||3.6|80|0.6
Carrot, cooked|Cenoura, cozida|30|0.8|6.7|0.2||2.6|26|0.1
Chicory, raw|Chicória, crua|14|1.1|2.9|0.1||2.2|45|0.5
Chayote, cooked|Chuchu, cozido|19|0.4|4.8|0||1|8|0.1
Chayote, raw|Chuchu, cru|17|0.7|4.1|0.1||1.3|12|0.2
Coriander, dried leaves|Coentro, folhas desidratadas|309|20.9|48|10.4||37.3|784|81.4
Kale, collard, raw|Couve, manteiga, crua|27|2.9|4.3|0.5||3.1|131|0.5
Kale, collard, sautéed|Couve, manteiga, refogada|90|1.7|8.7|6.6||5.7|177|0.5
Cauliflower, raw|Couve-flor, crua|23|1.9|4.5|0.2||2.4|18|0.5
Cauliflower, cooked|Couve-flor, cozida|19|1.2|3.9|0.3||2.1|16|0.1
Spinach, New Zealand, raw|Espinafre, Nova Zelândia, cru|16|2|2.6|0.2||2.1|98|0.4
Spinach, New Zealand, sautéed|Espinafre, Nova Zelândia, refogado|67|2.7|4.2|5.4||2.5|112|0.6
Flour, cassava, raw|Farinha, de mandioca, crua|361|1.6|87.9|0.3||6.4|65|1.1
Flour, cassava, toasted|Farinha, de mandioca, torrada|365|1.2|89.2|0.3||6.5|76|1.2
Flour, fermented cassava|Farinha, de puba|360|1.6|87.3|0.5||4.2|41|1.4
Starch, cassava|Fécula, de mandioca|331|0.5|81.1|0.3||0.6|12|0.1
Beans, sprouts, raw|Feijão, broto, cru|39|4.2|7.8|0.1||2|14|0.8
Taro yam (inhame), raw|Inhame, cru|97|2.1|23.2|0.2||1.7|12|0.4
Scarlet eggplant (jiló), raw|Jiló, cru|27|1.4|6.2|0.2||4.8|20|0.3
Jurubeba, raw|Jurubeba, crua|126|4.4|23.1|3.9||23.9|151|0.9
Cassava, raw|Mandioca, crua|151|1.1|36.2|0.3||1.9|15|0.3
Cassava, fried|Mandioca, frita|300|1.4|50.3|11.2||1.9|23|0.3
Basil, raw|Manjericão, cru|21|2|3.6|0.4||3.3|211|1
Maxixe gherkin, raw|Maxixe, cru|14|1.4|2.7|0.1||2.2|21|0.4
Mustard greens, leaf, raw|Mostarda, folha, crua|18|2.1|3.2|0.2||1.9|68|1.1
Gnocchi, potato, cooked|Nhoque, batata, cozido|181|5.9|36.8|1.9||1.8|11|1.6
Turnip, raw|Nabo, cru|18|1.2|4.1|0.1||2.6|42|0.2
Heart of palm, juçara, in brine|Palmito, juçara, em conserva|23|1.8|4.3|0.4||3.2|58|0.3
Heart of palm, peach palm, in brine|Palmito, pupunha, em conserva|29|2.5|5.5|0.5||2.6|32|0.2
Bread, cheese, raw|Pão, de queijo, cru|295|3.6|38.5|14||1|88|0.3
Cucumber, raw|Pepino, cru|10|0.9|2|0||1.1|10|0.1
Bell pepper, yellow, raw|Pimentão, amarelo, cru|28|1.2|6|0.4||1.9|10|0.4
Bell pepper, green, raw|Pimentão, verde, cru|21|1.1|4.9|0.2||2.6|9|0.4
Bell pepper, red, raw|Pimentão, vermelho, cru|23|1|5.5|0.1||1.6|6|0.3
Cassava starch, sweet|Polvilho, doce|351|0.4|86.8|0||0.2|27|0.5
Okra, raw|Quiabo, cru|30|1.9|6.4|0.3||4.6|112|0.4
Radish, raw|Rabanete, cru|14|1.4|2.7|0.1||2.2|21|0.4
Cabbage, white, raw|Repolho, branco, cru|17|0.9|3.9|0.1||1.9|35|0.2
Cabbage, purple, raw|Repolho, roxo, cru|31|1.9|7.2|0.1||2|44|0.5
Cabbage, purple, sautéed|Repolho, roxo, refogado|42|1.8|7.6|1.2||1.8|43|0.5
Rocket, raw|Rúcula, crua|13|1.8|2.2|0.1||1.7|117|0.9
Parsley, raw|Salsa, crua|33|3.3|5.7|0.6||1.9|179|3.2
Mixed vegetables, canned|Seleta de legumes, enlatada|57|3.4|12.7|0.4||3.1|16|1.1
Sow thistle, raw|Serralha, crua|30|2.7|4.9|0.7||3.5|126|1.3
Taioba greens, raw|Taioba, crua|34|2.9|5.4|0.9||4.5|141|1.9
Tomato, with seeds, raw|Tomate, com semente, cru|15|1.1|3.1|0.2||1.2|7|0.2
Tomato, paste|Tomate, extrato|61|2.4|15|0.2||2.8|29|2.1
Tomato, packaged sauce|Tomate, molho industrializado|38|1.4|7.7|0.9||3.1|12|1.6
Tomato, purée|Tomate, purê|28|1.4|6.9|0||1|13|1.3
Tomato, salad|Tomate, salada|21|0.8|5.1|0||2.3|7|0.3
Green beans, raw|Vagem, crua|25|1.8|5.3|0.2||2.4|41|0.4
Pineapple, pulp, frozen|Abacaxi, polpa, congelada|31|0.5|7.8|0.1||0.3|14|0.4
Abiu, raw|Abiu, cru|62|0.8|14.9|0.7||1.7|6|0.2
Açaí, pulp, frozen|Açaí, polpa, congelada|58|0.8|6.2|3.9||2.6|35|0.4
Acerola, raw|Acerola, crua|33|0.9|8|0.2||1.5|13|0.2
Acerola, pulp, frozen|Acerola, polpa, congelada|22|0.6|5.5|0||0.7|8|0.2
Plum, syrup, canned|Ameixa, calda, enlatada|183|0.4|46.9|0|~32|0.5|13|2.2
Plum, raw|Ameixa, crua|53|0.8|13.9|0||2.4|6|0.1
Plum, in syrup, canned, drained|Ameixa, em calda, enlatada, drenada|177|1|47.7|0.3|~28|4.5|39|2.7
Atemoya, raw|Atemoia, crua|97|1|25.3|0.3||2.1|23|0.2
Banana, plantain, raw|Banana, da terra, crua|128|1.4|33.7|0.2||1.5|4|0.3
Banana, sweet bar|Banana, doce em barra|280|2.2|75.7|0.1|~45|3.8|12|0.6
Banana, figo, raw|Banana, figo, crua|105|1.1|27.8|0.1||2.8|6|0.2
Banana, maçã, raw|Banana, maçã, crua|87|1.8|22.3|0.1||2.6|3|0.2
Banana, nanica, raw|Banana, nanica, crua|92|1.4|23.8|0.1||1.9|3|0.3
Banana, ouro, raw|Banana, ouro, crua|112|1.5|29.3|0.2||2|3|0.3
Banana, pacova, raw|Banana, pacova, crua|78|1.2|20.3|0.1||2|5|0.4
Cocoa fruit, raw|Cacau, cru|74|1|19.4|0.1||2.2|12|0.3
Ambarella (cajá-manga), raw|Cajá-Manga, cru|46|1.3|11.4|0||2.6|13|0.2
Cajá, pulp, frozen|Cajá, polpa, congelada|26|0.6|6.4|0.2||1.4|9|0.3
Cashew apple, raw|Caju, cru|43|1|10.3|0.3||1.7|1|0.2
Cashew apple, pulp, frozen|Caju, polpa, congelada|37|0.5|9.4|0.2||0.8|1|0.1
Cashew apple, concentrated juice, bottled|Caju, suco concentrado, envasado|45|0.4|10.7|0.2||0.6|1|0.1
Persimmon, chocolate, raw|Caqui, chocolate, cru|71|0.4|19.3|0.1||6.5|18|0.1
Star fruit, raw|Carambola, crua|46|0.9|11.5|0.2||2|5|0.2
Ciriguela, raw|Ciriguela, crua|76|1.4|18.9|0.4||3.9|27|0.4
Cupuaçu, raw|Cupuaçu, cru|49|1.2|10.4|1||3.1|13|0.5
Cupuaçu, pulp, frozen|Cupuaçu, polpa, congelada|49|0.8|11.4|0.6||1.6|5|0.3
Fig, raw|Figo, cru|41|1|10.2|0.2||1.8|27|0.2
Fig, canned, in syrup|Figo, enlatado, em calda|184|0.6|50.3|0.2|~42|2|33|0.5
Breadfruit, raw|Fruta-pão, crua|67|1.1|17.2|0.2||5.5|34|0.2
Guava, white, with skin, raw|Goiaba, branca, com casca, crua|52|0.9|12.4|0.5||6.3|5|0.2
Guava, soft paste|Goiaba, doce em pasta|269|0.6|74.1|0|~60|3.7|10|0.4
Guava, sweet, chunky paste|Goiaba, doce, cascão|286|0.4|78.7|0.1|~62|4.4|15|0.4
Guava, red, with skin, raw|Goiaba, vermelha, com casca, crua|54|1.1|13|0.4||6.2|4|0.2
Soursop, raw|Graviola, crua|62|0.8|15.8|0.2||1.9|40|0.2
Soursop, pulp, frozen|Graviola, polpa, congelada|38|0.6|9.8|0.1||1.2|6|0.1
Jabuticaba, raw|Jabuticaba, crua|58|0.6|15.3|0.1||2.3|8|0.1
Jackfruit, raw|Jaca, crua|88|1.4|22.5|0.3||2.4|11|0.4
Rose apple (jambo), raw|Jambo, cru|27|0.9|6.5|0.1||5.1|14|0.1
Java plum, raw|Jamelão, cru|41|0.5|10.6|0.1||1.8|3|0
Kiwi, raw|Kiwi, cru|51|1.3|11.5|0.6||2.7|24|0.3
Orange, navel, raw|Laranja, baía, crua|45|1|11.5|0.1||1.1|35|0.1
Orange, navel, juice|Laranja, baía, suco|37|0.7|8.7|0||0|6|0.1
Orange, plantain, raw|Laranja, da terra, crua|51|1.1|12.9|0.2||4|51|0.1
Orange, plantain, juice|Laranja, da terra, suco|41|0.7|9.6|0.1||1|13|0.1
Orange, lima, raw|Laranja, lima, crua|46|1.1|11.5|0.1||1.8|31|0.1
Orange, lima, juice|Laranja, lima, suco|39|0.7|9.2|0.1||0.4|8|0
Orange, pera, juice|Laranja, pêra, suco|33|0.7|7.6|0.1||0|7|0
Orange, Valencia, raw|Laranja, valência, crua|46|0.8|11.7|0.2||1.7|34|0.1
Orange, Valencia, juice|Laranja, valência, suco|36|0.5|8.6|0.1||0.4|9|0
Lemon, Rangpur, juice|Limão, cravo, suco|14|0.3|5.2|0||0|10|0.1
Lemon, key lime, juice|Limão, galego, suco|22|0.6|7.3|0.1||0|5|0.1
Lemon, Tahiti, raw|Limão, tahiti, cru|32|0.9|11.1|0.1||1.2|51|0.2
Apple, Argentinian, with skin, raw|Maçã, Argentina, com casca, crua|63|0.2|16.6|0.2||2|3|0.1
Macaúba palm fruit, raw|Macaúba, crua|404|2.1|13.9|40.7||13.4|67|0.8
Papaya, sweet in syrup, drained|Mamão, doce em calda, drenado|196|0.2|54|0.1|~48|1.3|20|0.1
Papaya, Formosa, raw|Mamão, Formosa, cru|45|0.8|11.6|0.1||1.8|25|0.2
Green papaya, sweet in syrup, drained|Mamão verde, doce em calda, drenado|209|0.3|57.6|0.1|~51|1.2|12|0.2
Mango, Palmer, raw|Manga, Palmer, crua|72|0.4|19.4|0.2||1.6|12|0.1
Mango, pulp, frozen|Manga, polpa, congelada|48|0.4|12.5|0.2||1.1|7|0.1
Mango, Tommy Atkins, raw|Manga, Tommy Atkins, crua|51|0.9|12.8|0.2||2.1|8|0.1
Passion fruit, raw|Maracujá, cru|68|2|12.3|2.1||1.1|5|0.6
Passion fruit, pulp, frozen|Maracujá, polpa, congelada|39|0.8|9.6|0.2||0.5|5|0.3
Passion fruit, concentrated juice, bottled|Maracujá, suco concentrado, envasado|42|0.8|9.6|0.2||0.4|4|0.3
Watermelon, raw|Melancia, crua|33|0.9|8.1|0||0.1|8|0.2
Melon, raw|Melão, cru|29|0.7|7.5|0||0.3|3|0.2
Mandarin, Murcott, raw|Mexerica, Murcote, crua|58|0.9|14.9|0.1||3.1|33|0.1
Mandarin, Rio, raw|Mexerica, Rio, crua|37|0.7|9.3|0.1||2.7|17|0.1
Loquat, raw|Nêspera, crua|43|0.3|11.5|0||3|20|0.1
Pequi, raw|Pequi, cru|205|2.3|13|18||19|32|0.3
Pear, Park, raw|Pêra, Park, crua|61|0.2|16.1|0.2||3|9|0.3
Pear, Williams, raw|Pêra, Williams, crua|53|0.6|14|0.1||3|8|0.1
Peach, Aurora, raw|Pêssego, Aurora, cru|36|0.8|9.3|0||1.4|3|0.2
Peach, canned, in syrup|Pêssego, enlatado, em calda|63|0.7|16.9|0|~9|1|4|0.6
Sugar apple, raw|Pinha, crua|88|1.5|22.4|0.3||3.4|21|0.2
Pitanga, raw|Pitanga, crua|41|0.9|10.2|0.2||3.2|18|0.4
Pitanga, pulp, frozen|Pitanga, polpa, congelada|19|0.3|4.8|0.1||0.7|8|0.4
Pomegranate, raw|Romã, crua|56|0.4|15.1|0||0.4|5|0.3
Tamarind, raw|Tamarindo, cru|276|3.2|72.5|0.5||6.4|37|0.6
Tangerine, Ponkan, raw|Tangerina, Poncã, crua|38|0.8|9.6|0.1||0.9|13|0.1
Tangerine, Ponkan, juice|Tangerina, Poncã, suco|36|0.5|8.8|0||0|4|0
Tucumã, raw|Tucumã, cru|262|2.1|26.5|19.1||12.7|46|0.6
Umbu, raw|Umbu, cru|37|0.8|9.4|0||2|12|0.1
Umbu, pulp, frozen|Umbu, polpa, congelada|34|0.5|8.8|0.1||1.3|11|0.2
Grapes, Italia, raw|Uva, Itália, crua|53|0.7|13.6|0.2||0.9|7|0.1
Grapes, Rubi, raw|Uva, Rubi, crua|49|0.6|12.7|0.2||0.9|8|0.2
Grapes, concentrated juice, bottled|Uva, suco concentrado, envasado|58|0|14.7|0||0.2|9|0.1
Oil, palm (dendê)|Azeite, de dendê|884|0|0|100||0|0|0
Oil, olive, extra virgin|Azeite, de oliva, extra virgem|884|0|0|100||0|0|0
Butter, unsalted|Manteiga, sem sal|758|0.4|0|86||0|4|0
Margarine, with hydrogenated oil, salted (65% fat)|Margarina, com óleo hidrogenado, com sal (65% de lipídeos)|596|0|0|67.4||0|6|0.1
Margarine, with hydrogenated oil, unsalted (80% fat)|Margarina, com óleo hidrogenado, sem sal (80% de lipídeos)|723|0|0|81.7||0|3|0.1
Margarine, with interesterified oil, salted (65% fat)|Margarina, com óleo interesterificado, com sal (65%de lipídeos)|594|0|0|67.2||0|5|0
Margarine, with interesterified oil, unsalted (65% fat)|Margarina, com óleo interesterificado, sem sal (65% de lipídeos)|593|0|0|67.1||0|5|0.1
Oil, babassu|Óleo, de babaçu|884|0|0|100||0|0|0
Oil, canola|Óleo, de canola|884|0|0|100||0|0|0
Oil, sunflower|Óleo, de girassol|884|0|0|100||0|0|0
Oil, corn|Óleo, de milho|884|0|0|100||0|0|0
Oil, pequi|Óleo, de pequi|884|0|0|100||0|0|0
Oil, soy|Óleo, de soja|884|0|0|100||0|0|0
Pollock, fillet, frozen, roasted|Abadejo, filé, congelado, assado|112|23.5|0|1.2||0|23|0.5
Pollock, fillet, frozen, cooked|Abadejo, filé, congelado, cozido|91|19.3|0|0.9||0|17|0.3
Pollock, fillet, frozen, raw|Abadejo, filé, congelado, cru|59|13.1|0|0.4||0|10|0.1
Pollock, fillet, frozen, grilled|Abadejo, filé, congelado, grelhado|130|27.6|0|1.3||0|20|0.3
Tuna, canned in oil|Atum, conserva em óleo|166|26.2|0|6||0|7|1.2
Tuna, fresh, raw|Atum, fresco, cru|118|25.7|0|0.9||0|7|1.3
Salt cod, salted, raw|Bacalhau, salgado, cru|136|29|0|1.3||0|157|0.9
Salt cod, salted, sautéed|Bacalhau, salgado, refogado|140|24|1.2|3.6||0|59|0.2
Dogfish, steak, with wheat flour, fried|Cação, posta, com farinha de trigo, frita|208|25|3.1|10||0.5|30|1
Dogfish, steak, cooked|Cação, posta, cozida|116|25.6|0|0.7||0|10|0.3
Dogfish, steak, raw|Cação, posta, crua|83|17.9|0|0.8||0|9|0.2
Prawns, Rio Grande, large, raw|Camarão, Rio Grande, grande, cru|47|10|0|0.5||0|51|0.7
Prawns, seabob, headless, with skin, fried|Camarão, Sete Barbas, sem cabeça, com casca, frito|231|18.4|2.9|15.6||0|960|2.4
Crab, cooked|Caranguejo, cozido|83|18.5|0|0.4||0|357|2.9
Corimba fish, raw|Corimba, cru|128|17.4|0|6||0|40|0.5
Corimbatá fish, roasted|Corimbatá, assado|261|19.9|0|19.6||0|22|1
Corimbatá fish, cooked|Corimbatá, cozido|239|20.1|0|16.9||0|65|0.6
Freshwater croaker, raw|Corvina de água doce, crua|101|18.9|0|2.2||0|39|0.3
Sea croaker, raw|Corvina do mar, crua|94|18.6|0|1.6||0|0|0.4
Large croaker, roasted|Corvina grande, assada|147|26.8|0|3.6||0|60|0.5
Large croaker, cooked|Corvina grande, cozida|100|23.4|0|2.6||0|69|0.6
Freshwater dourada, fresh|Dourada de água doce, fresca|131|18.8|0|5.6||0|12|0.2
Lambari fish, frozen, raw|Lambari, congelado, cru|131|16.8|0|6.5||0|1181|0.9
Lambari fish, frozen, fried|Lambari, congelado, frito|327|28.4|0|22.8||0|1881|0.8
Lambari fish, fresh, raw|Lambari, fresco, cru|152|15.7|0|9.4||0|590|0.6
Anchovy (manjuba), with wheat flour, fried|Manjuba, com farinha de trigo, frita|344|23.5|10.2|22.6||0.4|763|3
Anchovy (manjuba), fried|Manjuba, frita|349|30.1|0|24.5||0|575|0.9
Hake, fillet, roasted|Merluza, filé, assado|122|26.6|0|0.9||0|36|0.4
Hake, fillet, raw|Merluza, filé, cru|89|16.6|0|2||0|20|0.2
Hake, fillet, fried|Merluza, filé, frito|192|26.9|0|8.5||0|36|0.4
Whiting (pescada), white, raw|Pescada, branca, crua|111|16.3|0|4.6||0|16|0.2
Whiting (pescada), white, fried|Pescada, branca, frita|223|27.4|0|11.8||0|378|0.5
Whiting (pescada), fillet, with wheat flour, fried|Pescada, filé, com farinha de trigo, frito|283|21.4|5|19.1||0|26|0.9
Whiting (pescada), fillet, raw|Pescada, filé, cru|107|16.7|0|4||0|14|0.2
Whiting (pescada), fillet, fried|Pescada, filé, frito|154|28.6|0|3.6||0|10|0.3
Whiting (pescada), fillet, escabeche sauce|Pescada, filé, molho escabeche|142|11.8|5|8||0.8|20|1.5
Small whiting, raw|Pescadinha, crua|76|15.5|0|1.1||0|332|0.5
Pintado catfish, roasted|Pintado, assado|192|36.5|0|4||0|114|0.8
Pintado catfish, raw|Pintado, cru|91|18.6|0|1.3||0|12|0.2
Pintado catfish, grilled|Pintado, grelhado|152|30.8|0|2.3||0|69|0.5
Triggerfish (porquinho), raw|Porquinho, cru|93|20.5|0|0.6||0|26|0.4
Salmon, fillet, with skin, fresh, grilled|Salmão, filé, com pele, fresco, grelhado|229|23.9|0|14||0|29|0.5
Salmon, skinless, fresh, raw|Salmão, sem pele, fresco, cru|170|19.3|0|9.7||0|9|0.2
Sardine, roasted|Sardinha, assada|164|32.2|0|3||0|438|1.3
Sardine, canned in oil|Sardinha, conserva em óleo|285|15.9|0|24||0|550|3.5
Sardine, fried|Sardinha, frita|257|33.4|0|12.7||0|482|1.1
Sardine, whole, raw|Sardinha, inteira, crua|114|21.1|0|2.7||0|167|1.3
Peacock bass, fillet, frozen, raw|Tucunaré, filé, congelado, cru|88|18|0|1.2||0|19|0.3
Processed ham|Apresuntado|129|13.5|2.9|6.7||0|23|0.9
Beef stock, cube|Caldo de carne, tablete|241|7.8|15.1|16.6||0.6|129|0
Chicken stock, cube|Caldo de galinha, tablete|251|6.3|10.6|20.4||11.8|16|0.7
Beef, chuck, minced, cooked|Carne, bovina, acém, moído, cozido|212|26.7|0|10.9||0|4|2.7
Beef, chuck, minced, raw|Carne, bovina, acém, moído, cru|137|19.4|0|5.9||0|3|1.8
Beef, chuck, lean, cooked|Carne, bovina, acém, sem gordura, cozido|215|27.3|0|10.9||0|7|2.4
Beef, chuck, lean, raw|Carne, bovina, acém, sem gordura, cru|144|20.8|0|6.1||0|5|1.5
Beef, meatballs, raw|Carne, bovina, almôndegas, cruas|189|12.3|9.8|11.2||0|22|1.6
Beef, meatballs, fried|Carne, bovina, almôndegas, fritas|272|18.2|14.3|15.8||0|27|1.9
Beef, tripe, cooked|Carne, bovina, bucho, cozido|133|21.6|0|4.5||0|13|0.6
Beef, tripe, raw|Carne, bovina, bucho, cru|137|20.5|0|5.5||0|9|0.5
Beef, rib cap, with fat, raw|Carne, bovina, capa de contra-filé, com gordura, crua|217|19.2|0|15||0|6|1.5
Beef, rib cap, with fat, grilled|Carne, bovina, capa de contra-filé, com gordura, grelhada|312|30.7|0|20||0|7|2.6
Beef, rib cap, lean, raw|Carne, bovina, capa de contra-filé, sem gordura, crua|131|21.5|0|4.3||0|6|2
Beef, rib cap, lean, grilled|Carne, bovina, capa de contra-filé, sem gordura, grelhada|239|35.1|0|10||0|9|2.8
Beef, charque (jerked), cooked|Carne, bovina, charque, cozido|263|36.4|0|11.9||0|15|3.5
Beef, charque (jerked), raw|Carne, bovina, charque, cru|249|22.7|0|16.8||0|15|1.5
Beef, sirloin, breaded|Carne, bovina, contra-filé, à milanesa|352|20.6|12.2|24||0.4|15|2.9
Beef, rib eye, raw|Carne, bovina, contra-filé de costela, cru|202|19.8|0|13.1||0|3|1.6
Beef, rib eye, grilled|Carne, bovina, contra-filé de costela, grelhado|275|29.9|0|16.3||0|4|2.8
Beef, sirloin, with fat, raw|Carne, bovina, contra-filé, com gordura, cru|206|21.2|0|12.8||0|4|1.3
Beef, sirloin, with fat, grilled|Carne, bovina, contra-filé, com gordura, grelhado|278|32.4|0|15.5||0|4|2.4
Beef, sirloin, lean, raw|Carne, bovina, contra-filé, sem gordura, cru|157|24|0|6||0|4|1.7
Beef, sirloin, lean, grilled|Carne, bovina, contra-filé, sem gordura, grelhado|194|35.9|0|4.5||0|5|2.4
Beef, ribs, roasted|Carne, bovina, costela, assada|373|28.8|0|27.7||0|28|2.2
Beef, ribs, raw|Carne, bovina, costela, crua|358|16.7|0|31.8||0|0|1.2
Beef, outside round, lean, cooked|Carne, bovina, coxão duro, sem gordura, cozido|217|31.9|0|8.9||0|4|1.7
Beef, outside round, lean, raw|Carne, bovina, coxão duro, sem gordura, cru|148|21.5|0|6.2||0|3|1.9
Beef, topside, lean, cooked|Carne, bovina, coxão mole, sem gordura, cozido|219|32.4|0|8.9||0|4|2.6
Beef, topside, lean, raw|Carne, bovina, coxão mole, sem gordura, cru|169|21.2|0|8.7||0|3|1.9
Beef, hump (cupim), roasted|Carne, bovina, cupim, assado|330|28.6|0|23||0|8|2.7
Beef, hump (cupim), raw|Carne, bovina, cupim, cru|221|19.5|0|15.3||0|4|1.1
Beef, liver, raw|Carne, bovina, fígado, cru|141|20.7|1.1|5.4||0|4|5.6
Beef, liver, grilled|Carne, bovina, fígado, grelhado|225|29.9|4.2|9||0|6|5.8
Beef, tenderloin, lean, raw|Carne, bovina, filé mignon, sem gordura, cru|143|21.6|0|5.6||0|3|1.9
Beef, tenderloin, lean, grilled|Carne, bovina, filé mignon, sem gordura, grelhado|220|32.8|0|8.8||0|4|2.9
Beef, flank, lean, cooked|Carne, bovina, flanco, sem gordura, cozido|196|29.4|0|7.8||0|4|2.8
Beef, flank, lean, raw|Carne, bovina, flanco, sem gordura, cru|141|20|0|6.2||0|3|1.6
Beef, bavette (fraldinha), with fat, cooked|Carne, bovina, fraldinha, com gordura, cozida|338|24.2|0|26||0|3|2
Beef, bavette (fraldinha), with fat, raw|Carne, bovina, fraldinha, com gordura, crua|221|17.6|0|16.1||0|3|1.5
Beef, eye of round, cooked|Carne, bovina, lagarto, cozido|222|32.9|0|9.1||0|4|1.9
Beef, eye of round, raw|Carne, bovina, lagarto, cru|135|20.5|0|5.2||0|3|1.3
Beef, tongue, cooked|Carne, bovina, língua, cozida|315|21.4|0|24.8||0|6|2.1
Beef, tongue, raw|Carne, bovina, língua, crua|215|17.1|0|15.8||0|5|1.7
Beef, tri-tip (maminha), raw|Carne, bovina, maminha, crua|153|20.9|0|7||0|3|1.1
Beef, tri-tip (maminha), grilled|Carne, bovina, maminha, grelhada|153|30.7|0|2.4||0|4|2.4
Beef, rump heart, lean, raw|Carne, bovina, miolo de alcatra, sem gordura, cru|163|21.6|0|7.8||0|3|2
Beef, shank, lean, cooked|Carne, bovina, músculo, sem gordura, cozido|194|31.2|0|6.7||0|5|2.4
Beef, shank, lean, raw|Carne, bovina, músculo, sem gordura, cru|142|21.6|0|5.5||0|4|1.9
Beef, shoulder, with fat, raw|Carne, bovina, paleta, com gordura, crua|159|21.4|0|7.5||0|4|1.8
Beef, shoulder, lean, cooked|Carne, bovina, paleta, sem gordura, cozida|194|29.7|0|7.4||0|6|2.2
Beef, shoulder, lean, raw|Carne, bovina, paleta, sem gordura, crua|141|21|0|5.7||0|4|1.9
Beef, knuckle (patinho), lean, raw|Carne, bovina, patinho, sem gordura, cru|133|21.7|0|4.5||0|3|1.8
Beef, brisket, lean, cooked|Carne, bovina, peito, sem gordura, cozido|338|22.2|0|27||0|4|1.6
Beef, brisket, lean, raw|Carne, bovina, peito, sem gordura, cru|259|17.6|0|20.4||0|4|1.3
Beef, picanha, with fat, raw|Carne, bovina, picanha, com gordura, crua|213|18.8|0|14.7||0|2|1.7
Beef, picanha, with fat, grilled|Carne, bovina, picanha, com gordura, grelhada|289|26.4|0|19.5||0|4|3.2
Beef, picanha, lean, raw|Carne, bovina, picanha, sem gordura, crua|134|21.3|0|4.7||0|3|2.1
Beef, picanha, lean, grilled|Carne, bovina, picanha, sem gordura, grelhada|238|31.9|0|11.3||0|4|3.6
Beef, dried, cooked|Carne, bovina, seca, cozida|313|26.9|0|21.9||0|13|1.9
Beef, dried, raw|Carne, bovina, seca, crua|313|19.7|0|25.4||0|14|1.3
Chicken coxinha, fried|Coxinha de frango, frita|283|9.6|34.5|11.8||5|18|1.3
Croquette, meat, raw|Croquete, de carne, cru|246|12|13.9|15.6||0|15|2.5
Croquette, meat, fried|Croquete, de carne, frito|347|16.9|18.1|22.7||0|18|2.3
Chicken pie, pre-cooked, roasted|Empada de frango, pré-cozida, assada|358|6.9|47.5|15.6||2.2|16|1.2
Pie, chicken, pre-cooked|Empada, de frango, pré-cozida|377|7.3|35.5|22.9||2.2|14|0.7
Chicken, wing, with skin, raw|Frango, asa, com pele, crua|213|18.1|0|15.1||0|11|0.6
Chicken, free range, whole, with skin, cooked|Frango, caipira, inteiro, com pele, cozido|243|23.9|0|15.6||0|17|1.7
Chicken, free range, whole, skinless, cooked|Frango, caipira, inteiro, sem pele, cozido|196|29.6|0|7.7||0|66|2.1
Chicken, heart, raw|Frango, coração, cru|222|12.6|0|18.6||0|6|4.1
Chicken, heart, grilled|Frango, coração, grelhado|207|22.4|0.6|12.1||0|8|6.5
Chicken, drumstick, with skin, roasted|Frango, coxa, com pele, assada|215|28.5|0.1|10.4||0|8|1.2
Chicken, drumstick, with skin, raw|Frango, coxa, com pele, crua|161|17.1|0|9.8||0|8|0.7
Chicken, drumstick, skinless, cooked|Frango, coxa, sem pele, cozida|167|26.9|0|5.8||0|12|0.8
Chicken, drumstick, skinless, raw|Frango, coxa, sem pele, crua|120|17.8|0|4.9||0|8|0.8
Chicken, liver, raw|Frango, fígado, cru|106|17.6|0|3.5||0|6|9.5
Chicken, fillet, breaded|Frango, filé, à milanesa|221|28.5|7.5|7.8||1.1|9|1.1
Chicken, whole, with skin, raw|Frango, inteiro, com pele, cru|226|16.4|0|17.3||0|6|0.6
Chicken, whole, skinless, roasted|Frango, inteiro, sem pele, assado|187|28|0|7.5||0|9|0.6
Chicken, whole, skinless, cooked|Frango, inteiro, sem pele, cozido|170|25|0|7.1||0|8|0.5
Chicken, whole, skinless, raw|Frango, inteiro, sem pele, cru|129|20.6|0|4.6||0|7|0.5
Chicken, breast, with skin, roasted|Frango, peito, com pele, assado|212|33.4|0|7.6||0|8|0.5
Chicken, breast, with skin, raw|Frango, peito, com pele, cru|149|20.8|0|6.7||0|8|0.4
Chicken, breast, skinless, cooked|Frango, peito, sem pele, cozido|163|31.5|0|3.2||0|6|0.3
Chicken, breast, skinless, raw|Frango, peito, sem pele, cru|119|21.5|0|3||0|7|0.4
Chicken, thigh, with skin, roasted|Frango, sobrecoxa, com pele, assada|260|28.7|0|15.2||0|11|1.2
Chicken, thigh, with skin, raw|Frango, sobrecoxa, com pele, crua|255|15.5|0|20.9||0|7|0.7
Chicken, thigh, skinless, roasted|Frango, sobrecoxa, sem pele, assada|233|29.2|0|12||0|12|1.2
Chicken, thigh, skinless, raw|Frango, sobrecoxa, sem pele, crua|162|17.6|0|9.6||0|6|0.9
Burger, beef, raw|Hambúrguer, bovino, cru|215|13.2|4.2|16.2||0|34|1.9
Burger, beef, fried|Hambúrguer, bovino, frito|258|20|6.3|17||0|62|3
Burger, beef, grilled|Hambúrguer, bovino, grelhado|210|13.2|11.3|12.4||0|56|2.6
Sausage, chicken, raw|Linguiça, frango, crua|218|14.2|0|17.4||0|11|0.5
Sausage, chicken, fried|Linguiça, frango, frita|245|18.3|0|18.5||0|15|0.8
Sausage, chicken, grilled|Linguiça, frango, grelhada|244|18.2|0|18.4||0|14|0.7
Sausage, pork, raw|Linguiça, porco, crua|227|16.1|0|17.6||0|6|0.4
Sausage, pork, fried|Linguiça, porco, frita|280|20.5|0|21.3||0|8|0.9
Sausage, pork, grilled|Linguiça, porco, grelhada|296|23.2|0|21.9||0|8|1
Mortadella|Mortadela|269|12|5.8|21.6||0|67|1.5
Turkey, frozen, roasted|Peru, congelado, assado|163|26.2|0|5.7||0|14|0.6
Turkey, frozen, raw|Peru, congelado, cru|94|18.1|0|1.8||0|10|0.9
Pork, chop, raw|Porco, bisteca, crua|164|21.5|0|8||0|6|0.5
Pork, chop, fried|Porco, bisteca, frita|311|33.7|0|18.5||0|69|0.8
Pork, chop, grilled|Porco, bisteca, grelhada|280|28.9|0|17.4||0|34|0.9
Pork, ribs, roasted|Porco, costela, assada|402|30.2|0|30.3||0|17|1
Pork, ribs, raw|Porco, costela, crua|256|18|0|19.8||0|15|0.9
Pork, loin, raw|Porco, lombo, cru|176|22.6|0|8.8||0|4|0.5
Pork, ear, salted, raw|Porco, orelha, salgada, crua|258|18.5|0|19.9||0|5|1.4
Pork, leg, roasted|Porco, pernil, assado|262|32.1|0|13.9||0|18|1.3
Pork, leg, raw|Porco, pernil, cru|186|20.1|0|11.1||0|13|0.9
Pork, tail, salted, raw|Porco, rabo, salgado, cru|377|15.6|0|34.5||0|22|0.6
Ham, with fat cap|Presunto, com capa de gordura|128|14.4|1.4|6.8||0|12|0.7
Ham, without fat cap|Presunto, sem capa de gordura|94|14.3|2.1|2.7||0|23|0.8
Kibbeh, roasted|Quibe, assado|136|14.6|12.9|2.7||1.9|16|2.2
Kibbeh, raw|Quibe, cru|109|12.4|10.8|1.7||1.6|12|1.7
Kibbeh, fried|Quibe, frito|254|14.9|12.3|15.8||0|22|2
Salami|Salame|398|25.8|2.9|30.6||0|87|1.3
Pork fat (toucinho), raw|Toucinho, cru|593|11.5|0|60.3||0|2|0.4
Pork fat (toucinho), fried|Toucinho, frito|697|27.3|0|64.3||0|9|0.9
Dairy drink, peach|Bebida láctea, pêssego|55|2.1|7.6|1.9|~5|0.3|89|0
Cream|Creme de Leite|221|1.5|4.5|22.5||0|83|0.3
Yogurt, plain|Iogurte, natural|51|4.1|1.9|3||0|143|0
Yogurt, plain, skimmed|Iogurte, natural, desnatado|41|3.8|5.8|0.3||0|157|0
Yogurt, strawberry|Iogurte, sabor morango|70|2.7|9.7|2.3|~6|0.2|101|0
Yogurt, peach|Iogurte, sabor pêssego|68|2.5|9.4|2.3|~6|0.7|95|0.1
Milk, condensed|Leite, condensado|313|7.7|57|6.7|~45|0|246|0.1
Milk, goat|Leite, de cabra|66|3.1|5.2|3.8||0|112|0.1
Milk, cow, chocolate|Leite, de vaca, achocolatado|83|2.1|14.2|2.2|~9|0.6|70|0.5
Milk, cow, skimmed, powder|Leite, de vaca, desnatado, pó|362|34.7|53|0.9||0|1363|0.9
Milk, cow, whole, powder|Leite, de vaca, integral, pó|497|25.4|39.2|26.9||0|890|0.5
Milk, fermented|Leite, fermentado|70|1.9|15.7|0.1|~12|0|72|0
Cheese, Minas, semi-cured|Queijo, minas, meia cura|321|21.2|3.6|24.6||0|696|0.2
Cheese, parmesan|Queijo, parmesão|453|35.6|1.7|33.5||0|992|0.5
Cheese, processed|Queijo, pasteurizado|303|9.4|5.7|27.4||0|323|0.3
Cheese, petit suisse, strawberry|Queijo, petit suisse, morango|121|5.8|18.5|2.8|~14|0|731|0.1
Cheese, prato|Queijo, prato|360|22.7|1.9|29.1||0|940|0.3
Cheese, requeijão, creamy|Queijo, requeijão, cremoso|257|9.6|2.4|23.4||0|259|0.1
Cheese, ricotta|Queijo, ricota|140|12.6|3.8|8.1||0|253|0.1
Sports drink, assorted flavours|Bebida isotônica, sabores variados|26|0|6.4|0|6.4|0|1|0.7
Coffee, brewed 10%|Café, infusão 10%|9|0.7|1.5|0.1||0|3|0
Sugar cane, spirit (cachaça)|Cana, aguardente|216|0|0|0||0|0|0
Sugar cane, juice|Cana, caldo de|65|0|18.2|0||0.1|9|0.8
Beer, pilsner|Cerveja, pilsen|41|0.6|3.3|0||0|5|0
Tea, fennel, brewed 5%|Chá, erva-doce, infusão 5%|1|0|0.4|0||0|2|0
Tea, mate, brewed 5%|Chá, mate, infusão 5%|3|0|0.6|0.1||0|1|0
Tea, black, brewed 5%|Chá, preto, infusão 5%|2|0|0.6|0||0|0|0
Coconut, water|Coco, água de|22|0|5.3|0||0.1|19|0
Soft drink, tonic water|Refrigerante, tipo água tônica|31|0|8|0|~8|0|1|0
Soft drink, cola|Refrigerante, tipo cola|34|0|8.7|0|8.7|0|1|0
Soft drink, guarana|Refrigerante, tipo guaraná|39|0|10|0|10|0|1|0
Soft drink, orange|Refrigerante, tipo laranja|46|0|11.8|0|11.8|0|2|0
Soft drink, lemon|Refrigerante, tipo limão|40|0|10.3|0|10.3|0|2|0
Omelette, cheese|Omelete, de queijo|268|15.6|0.4|22||0|166|1.4
Egg, quail, whole, raw|Ovo, de codorna, inteiro, cru|177|13.7|0.8|12.7||0|79|3.3
Egg, hen, white, boiled 10 minutes|Ovo, de galinha, clara, cozida 10 minutos|59|13.4|0|0.1||0|6|0.1
Egg, hen, yolk, boiled 10 minutes|Ovo, de galinha, gema, cozida 10 minutos|353|15.9|1.6|30.8||0|114|2.9
Egg, hen, whole, raw|Ovo, de galinha, inteiro, cru|143|13|1.6|8.9||0|42|1.6
Egg, hen, whole, fried|Ovo, de galinha, inteiro, frito|240|15.6|1.2|18.6||0|73|2.1
Chocolate drink mix, powder|Achocolatado, pó|401|4.2|91.2|2.2|~75|3.9|44|5.4
Sugar, crystal|Açúcar, cristal|387|0.3|99.6|0|99.6|0|8|0.2
Sugar, muscovado|Açúcar, mascavo|369|0.8|94.5|0.1|94.5|0|127|8.3
Sugar, refined|Açúcar, refinado|387|0.3|99.5|0|99.5|0|4|0.1
Chocolate, milk|Chocolate, ao leite|540|7.2|59.6|30.3|~44|2.2|191|1.6
Chocolate, milk, with Brazil nuts|Chocolate, ao leite, com castanha do Pará|559|7.4|55.4|34.2|~40|2.5|171|1.5
Chocolate, milk, sugar free|Chocolate, ao leite, dietético|557|6.9|56.3|33.8||2.8|188|3.3
Chocolate, semi-dark|Chocolate, meio amargo|475|4.9|62.4|29.9|~47|4.9|45|3.6
White cocada (coconut sweet)|Cocada branca|449|1.1|81.4|13.6|~65|3.6|7|1.2
Sweet, pumpkin, creamy|Doce, de abóbora, cremoso|199|0.9|54.6|0.2|~46|2.3|13|0.9
Sweet, milk caramel (dulce de leche), creamy|Doce, de leite, cremoso|306|5.5|59.5|6|~45|0|195|0.1
Jelly, calf's foot, plain|Geleia, mocotó, natural|106|2.1|24.2|0.1|~20|0|4|0.1
Corn syrup|Glicose de milho|292|0|79.4|0|79.4|0|6|0.1
Maria mole (marshmallow sweet)|Maria mole|301|3.8|73.6|0.2|73.6|0.7|13|0.4
Maria mole (marshmallow sweet), toasted coconut|Maria mole, coco queimado|307|3.9|75.1|0.1|75.1|0.6|19|0.5
Quince paste|Marmelada|257|0.4|70.8|0.1|70.8|4.1|11|0.7
Cane molasses|Melado|297|0|76.6|0|76.6|0|102|5.4
Quindim|Quindim|411|4.7|46.3|24.4|~40|3.2|37|1.4
Rapadura|Rapadura|352|1|90.8|0.1|90.8|0|30|4.4
Coffee, powder, roasted|Café, pó, torrado|419|14.7|65.8|11.9||51.2|107|8.1
Cappuccino, powder|Cappuccino, pó|417|11.3|73.6|8.6|~45|2.4|467|2.3
Baking powder, chemical|Fermento em pó, químico|90|0.5|43.9|0.1||0|0|0
Yeast, biological, baker's, cube|Fermento, biológico, levedura, tablete|90|17|7.7|1.5||4.2|18|2.6
Gelatine, assorted flavours, powder|Gelatina, sabores variados, pó|380|8.9|89.2|0|89.2|0|27|0.3
Soy sauce|Shoyu|61|3.3|11.6|0.3||0|15|0.5
Salt seasoning|Tempero a base de sal|21|2.7|2.1|0.3||0.6|0|0
Olives, black, in brine|Azeitona, preta, conserva|194|1.2|5.5|20.3||4.6|59|5.5
Olives, green, in brine|Azeitona, verde, conserva|137|0.9|4.1|14.2||3.8|46|0.2
Whipped cream, spray, with vegetable fat|Chantilly, spray, com gordura vegetal|315|0.5|16.9|27.3|~14|0|2|0
Milk, coconut|Leite, de coco|166|1|2.2|18.4||0.7|6|0.5
Mayonnaise, traditional with egg|Maionese, tradicional com ovos|302|0.6|7.9|30.5||0|3|0.1
Acarajé|Acarajé|289|8.3|19.1|19.9||9.4|124|1.9
Carreteiro rice (with dried beef)|Arroz carreteiro|154|10.8|11.6|7.1||1.5|13|1
Baião de dois, rice and cowpeas|Baião de dois, arroz e feijão-de-corda|136|6.2|20.4|3.2||5.1|33|0.6
Barreado (beef stew)|Barreado|165|18.3|0.2|9.5||0.1|15|2.4
Steak with fried egg, sirloin|Bife à cavalo, com contra filé|291|23.7|0|21.1||0|26|2.1
Rice fritter|Bolinho de arroz|274|8|41.7|8.3||2.7|24|2.1
Bahian prawns|Camarão à baiana|101|7.9|3.2|6||0.4|43|1.4
Stuffed roll, cabbage|Charuto, de repolho|78|6.8|10.1|1.1||1.5|23|0.9
Couscous, paulista|Cuscuz, paulista|142|2.6|22.5|4.6||2.4|14|0.3
Cuxá, sauce|Cuxá, molho|80|5.6|5.7|3.6||3|105|0.9
Tripe stew|Dobradinha|125|19.8|0|4.4||0|11|1
Beef stroganoff|Estrogonofe de carne|173|15|3|10.8||0|28|2.7
Chicken stroganoff|Estrogonofe de frango|157|17.6|2.6|8||0|26|1.5
Feijão tropeiro|Feijão tropeiro mineiro|152|10.2|19.6|6.8||3.6|41|2.2
Feijoada|Feijoada|117|8.7|11.6|6.5||5.1|32|1.3
Chicken, with saffron|Frango, com açafrão|113|9.7|4.1|6.2||0.2|13|0.8
Pasta, Bolognese sauce|Macarrão, molho bolognesa|120|4.9|22.5|0.9||0.8|11|1.4
Maniçoba|Maniçoba|134|10|3.4|8.7||2.2|66|3.2
Quibebe (pumpkin mash)|Quibebe|86|8.6|6.6|2.7||1.7|8|0.8
Salad, vegetable, with mayonnaise|Salada, de legumes, com maionese|96|1.1|8.9|7||2.2|12|0.2
Salad, vegetable, steamed|Salada, de legumes, cozida no vapor|35|2|7.1|0.3||2.5|33|0.4
Salpicão (chicken salad), chicken|Salpicão, de frango|148|13.9|4.6|7.8||0.4|9|0.3
Sarapatel|Sarapatel|123|18.5|1.1|4.4||0|12|7.2
Tabbouleh|Tabule|57|2|10.6|1.2||2.1|19|0.6
Tacacá|Tacacá|47|7|3.4|0.4||0.2|45|0.9
Tapioca, with butter|Tapioca, com manteiga|348|0.1|63.6|10.9||0|30|0.2
Tucupi, with aromatic pepper|Tucupi, com pimenta-de-cheiro|27|2.1|4.7|0.3||0.2|28|1.1
Vaca atolada (beef and cassava)|Vaca atolada|145|5.1|10.1|9.3||2.3|63|0.7
Vatapá|Vatapá|255|6|9.7|23.2||1.7|47|1.4
Virado à paulista|Virado à paulista|307|10.2|14.1|25.6||2.2|41|1.1
Yakisoba|Yakisoba|113|7.5|18.3|2.6||1.1|14|0.6
Peanuts, kernel, raw|Amendoim, grão, cru|544|27.2|20.3|43.9||8|0|2.5
Peanuts, roasted, salted|Amendoim, torrado, salgado|606|22.5|18.7|54||7.8|39|1.3
Peas, in the pod|Ervilha, em vagem|88|7.5|14.2|0.5||9.7|24|1.4
Peas, canned, drained|Ervilha, enlatada, drenada|74|4.6|13.4|0.4||5.1|22|1.4
Beans, pinto, raw|Feijão, carioca, cru|329|20|61.2|1.3||18.4|123|8
Beans, black-eyed, cooked|Feijão, fradinho, cozido|78|5.1|13.5|0.6||7.5|17|1.1
Beans, black-eyed, raw|Feijão, fradinho, cru|339|20.2|61.2|2.4||23.6|78|5.1
Beans, jalo, cooked|Feijão, jalo, cozido|93|6.1|16.5|0.5||13.9|29|1.9
Beans, jalo, raw|Feijão, jalo, cru|328|20.1|61.5|0.9||30.3|98|7
Beans, black, raw|Feijão, preto, cru|324|21.3|58.8|1.2||21.8|111|6.5
Beans, speckled, cooked|Feijão, rajado, cozido|85|5.5|15.3|0.4||9.3|29|1.4
Beans, speckled, raw|Feijão, rajado, cru|326|17.3|62.9|1.2||24|111|18.6
Beans, pink, cooked|Feijão, rosinha, cozido|68|4.5|11.8|0.5||4.8|19|1.2
Beans, pink, raw|Feijão, rosinha, cru|337|20.9|62.2|1.3||20.6|68|5.3
Beans, purple, cooked|Feijão, roxo, cozido|77|5.7|12.9|0.5||11.5|23|1.4
Beans, purple, raw|Feijão, roxo, cru|331|22.2|60|1.2||33.8|120|6.9
Chickpeas, raw|Grão-de-bico, cru|355|21.2|57.9|5.4||12.4|114|5.4
Pigeon peas, raw|Guandu, cru|344|19|64|2.1||21.3|129|1.9
Lentils, raw|Lentilha, crua|339|23.2|62|0.8||16.9|54|7
Paçoca, peanut|Paçoca, amendoim|487|16|52.4|26.1|~35|7.3|22|1.1
Pé de moleque (peanut brittle), peanut|Pé-de-moleque, amendoim|503|13.2|54.7|28|~40|3.4|27|1.3
Soya, flour|Soja, farinha|404|36|38.4|14.6||20.2|206|13.1
Soya, soluble extract, plain, liquid|Soja, extrato solúvel, natural, fluido|39|2.4|4.3|1.6||0.4|17|0.4
Soya, soluble extract, powder|Soja, extrato solúvel, pó|459|35.7|28.5|26.2||7.3|359|7
Soya, cheese (tofu)|Soja, queijo (tofu)|64|6.6|2.1|4||0.8|81|1.4
Lupin beans, raw|Tremoço, cru|381|33.6|43.8|10.3||32.3|177|2.8
Lupin beans, in brine|Tremoço, em conserva|121|11.1|12.4|3.8||14.4|16|0.3
Almonds, toasted, salted|Amêndoa, torrada, salgada|581|18.6|29.5|47.3||11.6|237|3.1
Coconut, raw|Coco, cru|406|3.7|10.4|42||5.4|6|1.8
Flour, babassu, raw|Farinha, de mesocarpo de babaçu, crua|329|1.4|79.2|0.2||17.9|61|18.3
Sesame, seeds|Gergelim, semente|584|21.2|21.6|50.4||11.9|825|5.4
Flaxseed, seeds|Linhaça, semente|495|14.1|43.3|32.3||33.5|211|4.7
Pine seed (pinhão), cooked|Pinhão, cozido|174|3|43.9|0.7||15.6|16|0.8
Peach palm fruit, cooked|Pupunha, cozida|219|2.5|29.6|12.8||4.3|28|0.5
Walnut, raw|Noz, crua|620|14|18.4|59.4||7.2|105|2
`.trim().split('\n').map((row) => row.split('|'));

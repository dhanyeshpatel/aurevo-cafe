package com.aurevocafe.backend.service;

import com.aurevocafe.backend.config.AppProperties;
import com.aurevocafe.backend.entity.CafeSettings;
import com.aurevocafe.backend.entity.Customer;
import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.repository.CafeSettingsRepository;
import com.aurevocafe.backend.repository.CustomerRepository;
import com.aurevocafe.backend.repository.MenuItemRepository;
import com.aurevocafe.backend.repository.SequenceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataBootstrapService implements CommandLineRunner {

    private final CafeSettingsRepository settingsRepository;
    private final CustomerRepository customerRepository;
    private final MenuItemRepository menuItemRepository;
    private final SequenceRepository sequenceRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties properties;
    private final GlobalCoffeeCatalogImporter catalogImporter;
    private final CoffeeOriginCatalogImporter originCatalogImporter;

    public DataBootstrapService(
        CafeSettingsRepository settingsRepository,
        CustomerRepository customerRepository,
        MenuItemRepository menuItemRepository,
        SequenceRepository sequenceRepository,
        PasswordEncoder passwordEncoder,
        AppProperties properties,
        GlobalCoffeeCatalogImporter catalogImporter,
        CoffeeOriginCatalogImporter originCatalogImporter
    ) {
        this.settingsRepository = settingsRepository;
        this.customerRepository = customerRepository;
        this.menuItemRepository = menuItemRepository;
        this.sequenceRepository = sequenceRepository;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
        this.catalogImporter = catalogImporter;
        this.originCatalogImporter = originCatalogImporter;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedSettings();
        seedAdmin();
        seedMenu();
        catalogImporter.importCatalog();
        originCatalogImporter.importOriginsAndVarieties();
    }

    private void seedSettings() {
        CafeSettings s = settingsRepository.findById(1L).orElseGet(() -> {
            CafeSettings created = new CafeSettings();
            created.setId(1L);
            created.setCafeName("AUREVO CAFE");
            created.setTagline("Global Single-Estate Roastery & Artisanal Patisserie");
            created.setGstin(properties.getGstin());
            created.setAddress(properties.getAddress());
            created.setPhone(properties.getPhone());
            created.setEmail(properties.getEmail());
            created.setUpiId(properties.getUpiId() != null ? properties.getUpiId() : "");
            created.setUpiMerchantName(properties.getUpiName());
            created.setGstRatePercent(new BigDecimal("5.00"));
            created.setDeliveryFeeInr(new BigDecimal("45.00"));
            return created;
        });
        if ((s.getUpiId() == null || s.getUpiId().isBlank()) && properties.getUpiId() != null && !properties.getUpiId().isBlank()) {
            s.setUpiId(properties.getUpiId().trim());
        }
        settingsRepository.save(s);
    }

    private void seedAdmin() {
        String targetEmail = properties.getAdminSeedEmail().trim().toLowerCase();
        Customer admin = customerRepository.findByEmailIgnoreCase(targetEmail)
            .or(() -> customerRepository.findAll().stream().filter(c -> "ADMIN".equals(c.getRole())).findFirst())
            .orElseGet(() -> {
                Customer created = new Customer();
                created.setCustomerCode(sequenceRepository.nextCustomerCode());
                created.setFullName("AUREVO Owner");
                created.setMobile("+918799346359");
                created.setRole("ADMIN");
                created.setDefaultAddress(properties.getAddress());
                return created;
            });
        admin.setEmail(targetEmail);
        admin.setPasswordHash(passwordEncoder.encode(properties.getAdminSeedPassword()));
        customerRepository.save(admin);
    }

    private void seedMenu() {
        if (menuItemRepository.count() > 0) {
            return;
        }
        List<MenuItem> items = List.of(
            item("chikmagalur-filter-kaapi", "Chikmagalur Estate Filter Kaapi", "GLOBAL_COFFEE", "Indian Heritage",
                "India (Chikmagalur)", "Medium-Dark", "Jaggery, roasted hazelnut, velvety cocoa",
                "Slow-dripped South Indian brass-filter decoction balanced with micro-foamed A2 farm milk.",
                "80% Arabica Chikmagalur Estate coffee, 20% roasted chicory, boiled A2 whole milk, optional organic jaggery",
                "Dairy (optional Oat/Almond swap)", "Traditional Brass Filter", "210 ml", "210.00", 145, true, true, "/images/menu/filter-kaapi.jpg"),

            item("ethiopian-yirgacheffe-pour-over", "Ethiopian Yirgacheffe V60 Pour Over", "GLOBAL_COFFEE", "Manual Pour Over",
                "Ethiopia", "Light", "Jasmine blossom, bergamot, white peach",
                "Hand-poured washed heirloom beans from Gedeb highlands, crisp tea-like clarity and floral aromatics.",
                "100% single-origin Ethiopian Yirgacheffe washed Arabica beans, filtered mineralized spring water (93°C)",
                "None", "Hario V60 Pour Over", "250 ml", "320.00", 130, true, true, "/images/menu/pour-over.jpg"),

            item("italian-ristretto-doppio", "Classic Italian Ristretto Doppio", "GLOBAL_COFFEE", "Espresso Bar",
                "Italy", "Medium-Dark", "Dark chocolate, toasted almond, caramelized sugar",
                "Concentrated 18g double-ristretto pulled at 9 bars with rich tiger-striped hazelnut crema.",
                "100% Aurevo House Italian Espresso blend (Brazil Santos + India Arabica), purified brewing water",
                "None", "9-Bar Espresso Extraction", "60 ml", "190.00", 125, true, false, "/images/menu/espresso.jpg"),

            item("italian-velvet-cappuccino", "Milanese Velvet Cappuccino", "GLOBAL_COFFEE", "Espresso Bar",
                "Italy", "Medium", "Silky milk sweetness, milk chocolate, walnut",
                "Double espresso topped with dense, glossy steamed micro-foam and raw cocoa dusting.",
                "Double shot Aurevo Espresso, steamed whole milk micro-foam, organic Valrhona cocoa powder dusting",
                "Dairy (Oat/Soy available)", "Espresso + Micro-Foam", "240 ml", "250.00", 120, true, true, "/images/menu/cappuccino.jpg"),

            item("australian-flat-white", "Melbourne Double Flat White", "GLOBAL_COFFEE", "Global Classics",
                "Australia", "Medium", "Toffee, honeycomb, creamy hazelnut",
                "Velvety micro-foam poured seamlessly into a double ristretto for bold coffee-forward balance.",
                "Double ristretto (Colombia + Chikmagalur blend), silky textured micro-foam milk",
                "Dairy", "Double Ristretto + Silky Foam", "200 ml", "260.00", 140, true, false, "/images/menu/flat-white.jpg"),

            item("spanish-cortado-oro", "Madrid Golden Cortado", "GLOBAL_COFFEE", "Global Classics",
                "Spain", "Medium-Dark", "Roasted almond, dulce de leche, cacao nibs",
                "Equal parts bold double espresso and warm lightly textured milk served in fluted glass.",
                "Double shot espresso, equal measure steamed milk, pinch of organic orange zest oil",
                "Dairy", "1:1 Espresso & Milk", "120 ml", "230.00", 125, true, false, "/images/menu/cortado.jpg"),

            item("turkish-sand-brewed-kahve", "Istanbul Sand-Brewed Türk Kahvesi", "GLOBAL_COFFEE", "Heritage Brews",
                "Turkey", "Dark", "Spiced dark cocoa, smoky cardamom, molasses",
                "Ultra-fine ground Arabica slowly simmered in a copper cezve over hot quartz sand, served with Turkish delight.",
                "Extra-fine ground Turkish Arabica coffee, pure water, crushed green cardamom pod, 1 piece Rose Lokum (Turkish delight)",
                "Tree Nuts (pistachio in Lokum)", "Copper Cezve Hot Sand", "90 ml", "290.00", 110, true, true, "/images/menu/turkish-coffee.jpg"),

            item("vietnamese-ca-phe-sua-da", "Saigon Cà Phê Sữa Đá", "GLOBAL_COFFEE", "Iced Signatures",
                "Vietnam", "Dark", "Velvet caramel, roasted cacao, rich sweet cream",
                "Slow phin-dripped bold Vietnamese Robusta-Arabica over chilled condensed milk and crystal ice.",
                "Vietnamese Central Highlands dark roast coffee, sweetened condensed milk, crystal ice cubes",
                "Dairy", "Traditional Phin Filter", "260 ml", "275.00", 175, true, true, "/images/menu/vietnamese-coffee.jpg"),

            item("japanese-kyoto-cold-drip", "Kyoto 14-Hour Slow Cold Drip", "GLOBAL_COFFEE", "Iced Signatures",
                "Japan", "Light-Medium", "Cacao liquor, black cherry, velvety winey finish",
                "Ice-water brewed drop-by-drop over 14 hours in a glass Kyoto tower for zero bitterness.",
                "Kenya AA & Ethiopia single-origin coarse ground beans, 14-hour ice-melt filtered water, artisan clear ice sphere",
                "None", "14-Hour Kyoto Glass Tower", "240 ml", "340.00", 160, true, true, "/images/menu/cold-brew.jpg"),

            item("colombian-supremo-latte", "Bogotá Caramel Supremo Latte", "GLOBAL_COFFEE", "Espresso Bar",
                "Colombia", "Medium", "Salted butterscotch, red apple, toasted pecan",
                "Smooth Colombian Supremo espresso swirled with house-made burnt-sugar caramel and silky milk.",
                "Colombian Huila Supremo espresso, steamed milk, house-made salted caramel reduction (cane sugar, butter, sea salt)",
                "Dairy", "Espresso + Steamed Milk", "280 ml", "295.00", 120, true, false, "/images/menu/caramel-latte.jpg"),

            item("arabic-cardamom-qahwa", "Royal Saffron & Cardamom Qahwa", "GLOBAL_COFFEE", "Heritage Brews",
                "Saudi Arabia / UAE", "Light", "Kashmiri saffron, green cardamom, roasted clove",
                "Fragrant blonde-roasted Arabian Qahwa infused with saffron threads, served with Medjool dates.",
                "Light-roast Arabian Arabica beans, green cardamom, Kashmiri saffron strands, clove essence, 2 Medjool dates",
                "None", "Dallah Brass Infusion", "180 ml", "350.00", 85, true, false, "/images/menu/arabic-qahwa.jpg"),

            item("irish-cream-affogato", "Venetian Espresso Affogato", "GLOBAL_COFFEE", "Dessert Coffees",
                "Italy", "Medium-Dark", "Madagascar vanilla bean, bittersweet espresso, roasted cacao",
                "Chilled house-churned Madagascar vanilla gelato drowned in piping hot double espresso.",
                "House-churned vanilla bean gelato (milk, cream, sugar, Madagascar vanilla), double shot hot Aurevo espresso, crushed dark chocolate",
                "Dairy", "Hot Espresso over Gelato", "180 ml", "330.00", 125, true, false, "/images/menu/affogato.jpg"),

            // Coffee Beans Retail Packs
            item("beans-ethiopia-yirgacheffe", "Ethiopia Yirgacheffe Whole Beans", "COFFEE_BEANS", "Single-Origin Beans",
                "Ethiopia", "Light", "Bergamot, jasmine, sweet Meyer lemon",
                "Washed Grade-1 heirloom micro-lot from Gedeb (2,050m ASL), nitrogen-flushed for peak aroma.",
                "100% Specialty Grade-1 Ethiopian Yirgacheffe Arabica roasted coffee beans (Choose Whole Bean or Custom Grind)",
                "None", "V60 / Chemex / AeroPress", "250g Pack", "690.00", 0, true, true, "/images/menu/beans-ethiopia.jpg"),

            item("beans-chikmagalur-aa", "Chikmagalur Ratnagiri Estate AA Beans", "COFFEE_BEANS", "Indian Estate Beans",
                "India (Chikmagalur)", "Medium", "Milk chocolate, spiced fig, roasted almond",
                "Shade-grown under silver oak canopy at 1,350m in Karnataka; versatile for espresso and moka pot.",
                "100% Single-Estate Chikmagalur Arabica AA coffee beans (zero chicory, zero additives)",
                "None", "Espresso / Moka Pot / Filter", "250g Pack", "540.00", 0, true, true, "/images/menu/beans-chikmagalur.jpg"),

            item("beans-colombia-huila", "Colombia Huila Supremo Reserve", "COFFEE_BEANS", "Single-Origin Beans",
                "Colombia", "Medium", "Panela cane sugar, ripe plum, milk cocoa",
                "High-altitude small-holder harvest from Huila mountains with bright caramel sweetness.",
                "100% Colombian Huila Supremo washed Arabica beans",
                "None", "French Press / Espresso / Drip", "250g Pack", "720.00", 0, true, false, "/images/menu/beans-colombia.jpg"),

            item("beans-jamaica-blue-mountain", "Jamaica Blue Mountain Reserve", "COFFEE_BEANS", "Ultra-Rare Reserve",
                "Jamaica", "Medium", "Silky hazelnut, floral honey, zero bitterness",
                "Authentic high-elevation Blue Mountain certified micro-lot famous worldwide for silky balance.",
                "100% Certified Jamaica Blue Mountain Arabica whole beans",
                "None", "Pour Over / Siphon / French Press", "250g Pack", "2450.00", 0, true, true, "/images/menu/beans-jamaica.jpg"),

            item("beans-kenya-aa-nyeri", "Kenya Nyeri AA Blackcurrant Roast", "COFFEE_BEANS", "Single-Origin Beans",
                "Kenya", "Light-Medium", "Blackcurrant, hibiscus, ruby grapefruit",
                "Volcanic red-soil SL28 & SL34 varietals from Nyeri delivering vibrant berry acidity.",
                "100% Kenyan Nyeri AA SL28 & SL34 Arabica coffee beans",
                "None", "V60 / Cold Brew / Chemex", "250g Pack", "780.00", 0, true, false, "/images/menu/beans-kenya.jpg"),

            item("beans-sumatra-mandheling", "Sumatra Mandheling Dark Roast", "COFFEE_BEANS", "Bold & Earthy Beans",
                "Indonesia (Sumatra)", "Dark", "Dark cedar, baker's chocolate, sweet spice",
                "Wet-hulled Sumatran beans roasted deep for heavy syrupy body and bold espresso crema.",
                "100% Indonesian Sumatra Mandheling Giling Basah Arabica beans",
                "None", "Espresso / French Press / Milk Brews", "500g Pack", "1180.00", 0, true, false, "/images/menu/beans-sumatra.jpg"),

            // Food & Bakery Pairings
            item("french-butter-croissant", "Normandy Cultured Butter Croissant", "FOOD_PAIRING", "Artisan Viennoiserie",
                "France", "N/A", "Flaky honeycomb layers, cultured sweet butter",
                "72-hour cold-fermented sourdough laminated with French AOP cultured butter, baked fresh hourly.",
                "Unbleached French T45 wheat flour, French AOP cultured butter, organic milk, sourdough starter, sea salt, cane sugar",
                "Gluten, Dairy", "Stone Deck Baked", "95g Piece", "220.00", 0, true, true, "/images/menu/croissant.jpg"),

            item("pain-au-chocolat", "Valrhona 70% Pain au Chocolat", "FOOD_PAIRING", "Artisan Viennoiserie",
                "France", "N/A", "Crisp golden pastry, molten 70% dark chocolate",
                "Laminated butter pastry wrapped around twin batons of single-origin Valrhona Guanaja 70% chocolate.",
                "French T45 flour, AOP cultured butter, Valrhona 70% dark chocolate batons, organic milk, yeast, sea salt",
                "Gluten, Dairy, Soy (trace in chocolate)", "Stone Deck Baked", "110g Piece", "260.00", 15, true, false, "/images/menu/pain-au-chocolat.jpg"),

            item("classic-venetian-tiramisu", "House Espresso Mascarpone Tiramisu", "FOOD_PAIRING", "Patisserie & Cakes",
                "Italy", "N/A", "Velvety mascarpone, espresso-soaked savoiardi, cocoa",
                "Eggless artisanal tiramisu layered with Aurevo espresso-soaked ladyfingers and whipped mascarpone.",
                "Italian mascarpone cheese, heavy whipping cream, eggless savoiardi biscuits, freshly pulled Aurevo espresso, vanilla bean, Valrhona cocoa powder",
                "Gluten, Dairy", "Chilled Layered Dessert", "150g Jar", "360.00", 35, true, true, "/images/menu/tiramisu.jpg"),

            item("basque-burnt-cheesecake", "San Sebastián Burnt Cheesecake", "FOOD_PAIRING", "Patisserie & Cakes",
                "Spain", "N/A", "Caramelized crust, molten cream-cheese custard center",
                "Baked at high heat for a deeply caramelized top and creamy mousse-like heart (Eggless).",
                "Philadelphia-style cream cheese, heavy dairy cream, raw cane sugar, cornstarch, Madagascar vanilla paste, lemon zest",
                "Dairy", "High-Heat Convection", "160g Slice", "380.00", 0, true, true, "/images/menu/cheesecake.jpg"),

            item("truffle-mushroom-brioche", "Truffle Mushroom & Gruyère Brioche Melt", "FOOD_PAIRING", "Savory Bites",
                "France", "N/A", "Earthy wild mushrooms, nutty aged Gruyère, white truffle",
                "Toasted butter brioche filled with thyme-roasted cremini mushrooms, caramelized onions, and melted Gruyère.",
                "Artisan eggless milk brioche bread, cremini & shiitake mushrooms, aged Gruyère & mozzarella cheese, caramelized onions, white truffle oil, fresh thyme, black pepper",
                "Gluten, Dairy", "Griddled Panini Press", "210g Plate", "390.00", 0, true, false, "/images/menu/brioche-melt.jpg"),

            item("pistachio-rose-almond-biscotti", "Sicilian Pistachio & Almond Biscotti", "FOOD_PAIRING", "Artisan Cookies",
                "Italy", "N/A", "Crunchy toasted nuts, subtle orange blossom",
                "Twice-baked crisp Italian cantucci crafted specifically for dipping into espresso or cappuccino (Pack of 4).",
                "Whole California almonds, roasted Sicilian pistachios, unbleached wheat flour, organic butter, raw sugar, orange blossom water, baking powder",
                "Gluten, Dairy, Tree Nuts (Almond, Pistachio)", "Twice-Baked Crisp", "4 Pieces (120g)", "210.00", 0, true, false, "/images/menu/biscotti.jpg")
        );

        menuItemRepository.saveAll(items);
    }

    private MenuItem item(
        String slug, String name, String category, String subcategory,
        String originCountry, String roastLevel, String tastingNotes,
        String shortDescription, String ingredients, String allergens,
        String brewingMethod, String servingSize, String price, int caffeine,
        boolean isVeg, boolean isFeatured, String imageUrl
    ) {
        MenuItem m = new MenuItem();
        m.setSlug(slug);
        m.setName(name);
        m.setCategory(category);
        m.setSubcategory(subcategory);
        m.setOriginCountry(originCountry);
        m.setRoastLevel(roastLevel);
        m.setTastingNotes(tastingNotes);
        m.setShortDescription(shortDescription);
        m.setIngredients(ingredients);
        m.setAllergens(allergens);
        m.setBrewingMethod(brewingMethod);
        m.setServingSize(servingSize);
        m.setPriceInr(new BigDecimal(price));
        m.setCaffeineMg(caffeine);
        m.setIsVeg(isVeg);
        m.setIsFeatured(isFeatured);
        m.setStockQty(60);
        m.setIsAvailable(true);
        m.setImageUrl(imageUrl);
        return m;
    }
}

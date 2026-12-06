package com.aurevocafe.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "menu_items")
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 140)
    private String slug;

    @Column(nullable = false, length = 140)
    private String name;

    @Column(name = "local_name", length = 160)
    private String localName;

    @Column(columnDefinition = "TEXT")
    private String aliases;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(nullable = false, length = 80)
    private String subcategory;

    @Column(length = 80)
    private String region;

    @Column(name = "origin_country", nullable = false, length = 80)
    private String originCountry;

    @Column(name = "roast_level", nullable = false, length = 40)
    private String roastLevel = "Medium";

    @Column(name = "serving_temp", nullable = false, length = 30)
    private String servingTemp = "Hot";

    @Column(name = "tasting_notes", nullable = false)
    private String tastingNotes;

    @Column(name = "short_description", nullable = false, columnDefinition = "TEXT")
    private String shortDescription;

    @Column(name = "recipe_difference", columnDefinition = "TEXT")
    private String recipeDifference;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String ingredients;

    @Column(nullable = false)
    private String allergens = "None";

    @Column(name = "brewing_method", length = 180)
    private String brewingMethod;

    @Column(name = "serving_size", nullable = false, length = 60)
    private String servingSize;

    @Column(name = "price_inr", precision = 10, scale = 2)
    private BigDecimal priceInr;

    @Column(name = "caffeine_mg", nullable = false)
    private Integer caffeineMg = 0;

    @Column(name = "is_veg", nullable = false)
    private Boolean isVeg = true;

    @Column(name = "is_featured", nullable = false)
    private Boolean isFeatured = false;

    @Column(name = "stock_qty", nullable = false)
    private Integer stockQty = 0;

    @Column(name = "is_available", nullable = false)
    private Boolean isAvailable = false;

    @Column(name = "catalog_status", nullable = false, length = 20)
    private String catalogStatus = "PUBLISHED";

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "image_alt", length = 300)
    private String imageAlt;

    @Column(name = "image_source", length = 350)
    private String imageSource;

    @Column(name = "origin_id")
    private Long originId;

    @Column(name = "growing_region", length = 120)
    private String growingRegion;

    @Column(length = 60)
    private String species;

    @Column(length = 160)
    private String variety;

    @Column(name = "processing_method", length = 120)
    private String processingMethod;

    @Column(name = "pack_weight_grams")
    private Integer packWeightGrams;

    @Column(name = "grind_options", length = 240)
    private String grindOptions;

    @Column(name = "supplier_name", length = 180)
    private String supplierName;

    @Column(name = "estate_name", length = 180)
    private String estateName;

    @Column(length = 180)
    private String certifications;

    @Column(name = "harvest_date", length = 80)
    private String harvestDate;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getLocalName() { return localName; }
    public void setLocalName(String localName) { this.localName = localName; }

    public String getAliases() { return aliases; }
    public void setAliases(String aliases) { this.aliases = aliases; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSubcategory() { return subcategory; }
    public void setSubcategory(String subcategory) { this.subcategory = subcategory; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getOriginCountry() { return originCountry; }
    public void setOriginCountry(String originCountry) { this.originCountry = originCountry; }

    public String getRoastLevel() { return roastLevel; }
    public void setRoastLevel(String roastLevel) { this.roastLevel = roastLevel; }

    public String getServingTemp() { return servingTemp; }
    public void setServingTemp(String servingTemp) { this.servingTemp = servingTemp; }

    public String getTastingNotes() { return tastingNotes; }
    public void setTastingNotes(String tastingNotes) { this.tastingNotes = tastingNotes; }

    public String getShortDescription() { return shortDescription; }
    public void setShortDescription(String shortDescription) { this.shortDescription = shortDescription; }

    public String getRecipeDifference() { return recipeDifference; }
    public void setRecipeDifference(String recipeDifference) { this.recipeDifference = recipeDifference; }

    public String getIngredients() { return ingredients; }
    public void setIngredients(String ingredients) { this.ingredients = ingredients; }

    public String getAllergens() { return allergens; }
    public void setAllergens(String allergens) { this.allergens = allergens; }

    public String getBrewingMethod() { return brewingMethod; }
    public void setBrewingMethod(String brewingMethod) { this.brewingMethod = brewingMethod; }

    public String getServingSize() { return servingSize; }
    public void setServingSize(String servingSize) { this.servingSize = servingSize; }

    public BigDecimal getPriceInr() { return priceInr; }
    public void setPriceInr(BigDecimal priceInr) { this.priceInr = priceInr; }

    public Integer getCaffeineMg() { return caffeineMg; }
    public void setCaffeineMg(Integer caffeineMg) { this.caffeineMg = caffeineMg; }

    public Boolean getIsVeg() { return isVeg; }
    public void setIsVeg(Boolean veg) { isVeg = veg; }

    public Boolean getIsFeatured() { return isFeatured; }
    public void setIsFeatured(Boolean featured) { isFeatured = featured; }

    public Integer getStockQty() { return stockQty; }
    public void setStockQty(Integer stockQty) { this.stockQty = stockQty; }

    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean available) { isAvailable = available; }

    public String getCatalogStatus() { return catalogStatus; }
    public void setCatalogStatus(String catalogStatus) { this.catalogStatus = catalogStatus; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getImageAlt() { return imageAlt; }
    public void setImageAlt(String imageAlt) { this.imageAlt = imageAlt; }

    public String getImageSource() { return imageSource; }
    public void setImageSource(String imageSource) { this.imageSource = imageSource; }

    public Long getOriginId() { return originId; }
    public void setOriginId(Long originId) { this.originId = originId; }

    public String getGrowingRegion() { return growingRegion; }
    public void setGrowingRegion(String growingRegion) { this.growingRegion = growingRegion; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public String getVariety() { return variety; }
    public void setVariety(String variety) { this.variety = variety; }

    public String getProcessingMethod() { return processingMethod; }
    public void setProcessingMethod(String processingMethod) { this.processingMethod = processingMethod; }

    public Integer getPackWeightGrams() { return packWeightGrams; }
    public void setPackWeightGrams(Integer packWeightGrams) { this.packWeightGrams = packWeightGrams; }

    public String getGrindOptions() { return grindOptions; }
    public void setGrindOptions(String grindOptions) { this.grindOptions = grindOptions; }

    public String getSupplierName() { return supplierName; }
    public void setSupplierName(String supplierName) { this.supplierName = supplierName; }

    public String getEstateName() { return estateName; }
    public void setEstateName(String estateName) { this.estateName = estateName; }

    public String getCertifications() { return certifications; }
    public void setCertifications(String certifications) { this.certifications = certifications; }

    public String getHarvestDate() { return harvestDate; }
    public void setHarvestDate(String harvestDate) { this.harvestDate = harvestDate; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}

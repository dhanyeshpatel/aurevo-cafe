package com.aurevocafe.backend.service;

import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.repository.MenuItemRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.util.List;

@Service
public class GlobalCoffeeCatalogImporter {

    public record CatalogDrinkEntry(
        String slug,
        String name,
        String localName,
        String aliases,
        String category,
        String subcategory,
        String region,
        String originCountry,
        String roastLevel,
        String servingTemp,
        String tastingNotes,
        String shortDescription,
        String recipeDifference,
        String ingredients,
        String allergens,
        String brewingMethod,
        String servingSize,
        Integer caffeineMg,
        Boolean isVeg,
        Boolean isFeatured,
        String catalogStatus,
        String imageUrl,
        String imageAlt,
        String imageSource
    ) {}

    public record ImportSummary(
        int catalogEntries,
        int existingPreserved,
        int metadataEnriched,
        int newlyInsertedPublished,
        int newlyInsertedDraft,
        long totalCatalogCount
    ) {}

    private final MenuItemRepository menuItemRepository;
    private final ObjectMapper objectMapper;

    public GlobalCoffeeCatalogImporter(MenuItemRepository menuItemRepository, ObjectMapper objectMapper) {
        this.menuItemRepository = menuItemRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public ImportSummary importCatalog() {
        List<CatalogDrinkEntry> entries = loadEntries();
        int existingPreserved = 0;
        int metadataEnriched = 0;
        int newlyInsertedPublished = 0;
        int newlyInsertedDraft = 0;

        for (CatalogDrinkEntry entry : entries) {
            var existingOpt = menuItemRepository.findBySlug(entry.slug());
            if (existingOpt.isPresent()) {
                MenuItem existing = existingOpt.get();
                existingPreserved++;
                if (enrichExistingMetadata(existing, entry)) {
                    menuItemRepository.save(existing);
                    metadataEnriched++;
                }
                continue;
            }

            MenuItem item = new MenuItem();
            item.setSlug(entry.slug());
            item.setName(entry.name());
            item.setLocalName(entry.localName());
            item.setAliases(entry.aliases());
            item.setCategory(entry.category());
            item.setSubcategory(entry.subcategory());
            item.setRegion(entry.region());
            item.setOriginCountry(entry.originCountry());
            item.setRoastLevel(entry.roastLevel());
            item.setServingTemp(entry.servingTemp() != null ? entry.servingTemp() : "Hot");
            item.setTastingNotes(entry.tastingNotes());
            item.setShortDescription(entry.shortDescription());
            item.setRecipeDifference(entry.recipeDifference());
            item.setIngredients(entry.ingredients());
            item.setAllergens(entry.allergens());
            item.setBrewingMethod(entry.brewingMethod());
            item.setServingSize(entry.servingSize());
            item.setCaffeineMg(entry.caffeineMg() != null ? entry.caffeineMg() : 0);
            item.setIsVeg(entry.isVeg() != null ? entry.isVeg() : true);
            item.setIsFeatured(Boolean.TRUE.equals(entry.isFeatured()));

            // Never invent a price or default stock to make a newly imported item purchasable
            item.setPriceInr(null);
            item.setStockQty(0);
            item.setIsAvailable(false);

            String status = "DRAFT".equalsIgnoreCase(entry.catalogStatus()) || entry.imageUrl() == null
                ? "DRAFT"
                : "PUBLISHED";
            item.setCatalogStatus(status);
            item.setImageUrl(entry.imageUrl());
            item.setImageAlt(entry.imageAlt());
            item.setImageSource(entry.imageSource());

            menuItemRepository.save(item);
            if ("PUBLISHED".equals(status)) {
                newlyInsertedPublished++;
            } else {
                newlyInsertedDraft++;
            }
        }

        // Also ensure any existing bean / bakery items have sensible region / servingTemp defaults
        for (MenuItem m : menuItemRepository.findAll()) {
            boolean changed = false;
            if (m.getRegion() == null || m.getRegion().isBlank()) {
                m.setRegion(inferRegion(m.getOriginCountry()));
                changed = true;
            }
            if (m.getImageAlt() == null || m.getImageAlt().isBlank()) {
                m.setImageAlt(m.getName() + " from " + m.getOriginCountry());
                changed = true;
            }
            if (m.getImageSource() == null || m.getImageSource().isBlank()) {
                m.setImageSource("AUREVO CAFE local verified asset (" + m.getImageUrl() + ")");
                changed = true;
            }
            if ("COFFEE_BEANS".equals(m.getCategory()) && "Hot".equals(m.getServingTemp())) {
                m.setServingTemp("Whole / Ground Beans");
                changed = true;
            }
            if ("FOOD_PAIRING".equals(m.getCategory()) && "Hot".equals(m.getServingTemp())) {
                m.setServingTemp("Freshly Baked");
                changed = true;
            }
            if (changed) {
                menuItemRepository.save(m);
            }
        }

        return new ImportSummary(
            entries.size(),
            existingPreserved,
            metadataEnriched,
            newlyInsertedPublished,
            newlyInsertedDraft,
            menuItemRepository.count()
        );
    }

    private boolean enrichExistingMetadata(MenuItem existing, CatalogDrinkEntry entry) {
        boolean changed = false;
        // Preserve existing id, priceInr, stockQty, isAvailable, isFeatured, and imageUrl!
        if (isBlank(existing.getLocalName()) && !isBlank(entry.localName())) {
            existing.setLocalName(entry.localName());
            changed = true;
        }
        if (isBlank(existing.getAliases()) && !isBlank(entry.aliases())) {
            existing.setAliases(entry.aliases());
            changed = true;
        }
        if (isBlank(existing.getRegion()) && !isBlank(entry.region())) {
            existing.setRegion(entry.region());
            changed = true;
        }
        if (isBlank(existing.getRecipeDifference()) && !isBlank(entry.recipeDifference())) {
            existing.setRecipeDifference(entry.recipeDifference());
            changed = true;
        }
        if (isBlank(existing.getImageAlt()) && !isBlank(entry.imageAlt())) {
            existing.setImageAlt(entry.imageAlt());
            changed = true;
        }
        if (isBlank(existing.getImageSource()) && !isBlank(entry.imageSource())) {
            existing.setImageSource(entry.imageSource());
            changed = true;
        }
        if (!isBlank(entry.servingTemp()) && !entry.servingTemp().equals(existing.getServingTemp())) {
            existing.setServingTemp(entry.servingTemp());
            changed = true;
        }
        return changed;
    }

    private String inferRegion(String originCountry) {
        if (originCountry == null) return "Global";
        String o = originCountry.toLowerCase();
        if (o.contains("india")) return "India & South Asia";
        if (o.contains("ethiopia") || o.contains("kenya") || o.contains("turkey") || o.contains("saudi") || o.contains("egypt") || o.contains("senegal") || o.contains("morocco")) return "Middle East & Africa";
        if (o.contains("vietnam") || o.contains("japan") || o.contains("indonesia") || o.contains("malaysia") || o.contains("singapore") || o.contains("hong kong")) return "East & Southeast Asia";
        if (o.contains("colombia") || o.contains("jamaica") || o.contains("brazil") || o.contains("mexico") || o.contains("cuba") || o.contains("australia")) return "Americas & Oceania";
        if (o.contains("italy") || o.contains("france") || o.contains("spain") || o.contains("portugal") || o.contains("austria") || o.contains("greece")) return "Europe & Mediterranean";
        return "Global";
    }

    private List<CatalogDrinkEntry> loadEntries() {
        try (InputStream is = new ClassPathResource("catalog/world-coffee-catalog.json").getInputStream()) {
            return objectMapper.readValue(is, new TypeReference<>() {});
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to load world-coffee-catalog.json", ex);
        }
    }

    private boolean isBlank(String val) {
        return val == null || val.isBlank();
    }
}

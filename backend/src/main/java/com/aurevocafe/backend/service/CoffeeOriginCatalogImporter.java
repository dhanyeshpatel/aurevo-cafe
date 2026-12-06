package com.aurevocafe.backend.service;

import com.aurevocafe.backend.entity.CoffeeOrigin;
import com.aurevocafe.backend.entity.CoffeeVariety;
import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.repository.CoffeeOriginRepository;
import com.aurevocafe.backend.repository.CoffeeVarietyRepository;
import com.aurevocafe.backend.repository.MenuItemRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.*;

@Service
public class CoffeeOriginCatalogImporter {

    public record VarietyEntry(
        String slug,
        String name,
        String species,
        String lineage,
        String aliases,
        Boolean wcrVerified,
        String notes,
        String sourceName,
        String sourceUrl,
        String verifiedDate
    ) {}

    public record OriginEntry(
        String slug,
        String country,
        String macroRegion,
        String growingRegion,
        String localName,
        String aliases,
        String species,
        String processingMethods,
        String elevationMasl,
        String originStory,
        String imageUrl,
        String imageAlt,
        String imageCaption,
        String imageSource,
        String sourceName,
        String sourceUrl,
        String verifiedDate,
        Boolean icoMember,
        List<String> varieties,
        String matchedBeanSlug
    ) {}

    public record CatalogRoot(
        List<VarietyEntry> varieties,
        List<OriginEntry> origins
    ) {}

    public record OriginImportSummary(
        int varietiesPreserved,
        int varietiesInserted,
        int originsPreserved,
        int originsInserted,
        int beanSkusMatched,
        long producingCountriesCount,
        long originProfilesCount,
        long varietiesCount,
        long purchasableBeanSkusCount
    ) {}

    private final CoffeeVarietyRepository varietyRepository;
    private final CoffeeOriginRepository originRepository;
    private final MenuItemRepository menuItemRepository;
    private final ObjectMapper objectMapper;

    public CoffeeOriginCatalogImporter(
        CoffeeVarietyRepository varietyRepository,
        CoffeeOriginRepository originRepository,
        MenuItemRepository menuItemRepository,
        ObjectMapper objectMapper
    ) {
        this.varietyRepository = varietyRepository;
        this.originRepository = originRepository;
        this.menuItemRepository = menuItemRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public OriginImportSummary importOriginsAndVarieties() {
        CatalogRoot root = loadCatalog();
        Map<String, CoffeeVariety> varietyMap = new LinkedHashMap<>();
        int varietiesPreserved = 0;
        int varietiesInserted = 0;

        for (VarietyEntry vEntry : root.varieties()) {
            var existingOpt = varietyRepository.findBySlug(vEntry.slug());
            if (existingOpt.isPresent()) {
                varietyMap.put(vEntry.slug(), existingOpt.get());
                varietiesPreserved++;
            } else {
                CoffeeVariety v = new CoffeeVariety();
                v.setSlug(vEntry.slug());
                v.setName(vEntry.name());
                v.setSpecies(vEntry.species());
                v.setLineage(vEntry.lineage());
                v.setAliases(vEntry.aliases());
                v.setWcrVerified(vEntry.wcrVerified() != null ? vEntry.wcrVerified() : true);
                v.setNotes(vEntry.notes());
                v.setSourceName(vEntry.sourceName());
                v.setSourceUrl(vEntry.sourceUrl());
                v.setVerifiedDate(LocalDate.parse(vEntry.verifiedDate()));
                CoffeeVariety saved = varietyRepository.save(v);
                varietyMap.put(vEntry.slug(), saved);
                varietiesInserted++;
            }
        }

        int originsPreserved = 0;
        int originsInserted = 0;
        int beanSkusMatched = 0;

        for (OriginEntry oEntry : root.origins()) {
            CoffeeOrigin origin;
            var existingOpt = originRepository.findBySlug(oEntry.slug());
            if (existingOpt.isPresent()) {
                origin = existingOpt.get();
                originsPreserved++;
            } else {
                origin = new CoffeeOrigin();
                origin.setSlug(oEntry.slug());
                origin.setCountry(oEntry.country());
                origin.setMacroRegion(oEntry.macroRegion());
                origin.setGrowingRegion(oEntry.growingRegion());
                origin.setLocalName(oEntry.localName());
                origin.setAliases(oEntry.aliases());
                origin.setSpecies(oEntry.species());
                origin.setProcessingMethods(oEntry.processingMethods());
                origin.setElevationMasl(oEntry.elevationMasl());
                origin.setOriginStory(oEntry.originStory());
                origin.setImageUrl(oEntry.imageUrl());
                origin.setImageAlt(oEntry.imageAlt());
                origin.setImageCaption(oEntry.imageCaption());
                origin.setImageSource(oEntry.imageSource());
                origin.setSourceName(oEntry.sourceName());
                origin.setSourceUrl(oEntry.sourceUrl());
                origin.setVerifiedDate(LocalDate.parse(oEntry.verifiedDate()));
                origin.setIcoMember(oEntry.icoMember() != null ? oEntry.icoMember() : true);

                if (oEntry.varieties() != null) {
                    for (String vSlug : oEntry.varieties()) {
                        CoffeeVariety v = varietyMap.get(vSlug);
                        if (v != null) {
                            origin.getVarieties().add(v);
                        }
                    }
                }
                origin = originRepository.save(origin);
                originsInserted++;
            }

            if (oEntry.matchedBeanSlug() != null && !oEntry.matchedBeanSlug().isBlank()) {
                var beanOpt = menuItemRepository.findBySlug(oEntry.matchedBeanSlug());
                if (beanOpt.isPresent()) {
                    MenuItem bean = beanOpt.get();
                    if (enrichExistingBeanSku(bean, origin)) {
                        menuItemRepository.save(bean);
                    }
                    beanSkusMatched++;
                }
            }
        }

        List<CoffeeOrigin> allOrigins = originRepository.findAll();
        long countriesCount = allOrigins.stream().map(CoffeeOrigin::getCountry).distinct().count();
        long purchasableBeans = menuItemRepository.findByCatalogStatusOrderByIsFeaturedDescIdAsc("PUBLISHED").stream()
            .filter(m -> "COFFEE_BEANS".equals(m.getCategory()))
            .filter(m -> m.getPriceInr() != null && Boolean.TRUE.equals(m.getIsAvailable()) && m.getStockQty() > 0)
            .count();

        return new OriginImportSummary(
            varietiesPreserved,
            varietiesInserted,
            originsPreserved,
            originsInserted,
            beanSkusMatched,
            countriesCount,
            allOrigins.size(),
            varietyRepository.count(),
            purchasableBeans
        );
    }

    private boolean enrichExistingBeanSku(MenuItem bean, CoffeeOrigin origin) {
        boolean changed = false;
        // Never overwrite existing ID, priceInr, stockQty, isAvailable, or unconfirmed supplier/harvest/certifications!
        if (bean.getOriginId() == null) {
            bean.setOriginId(origin.getId());
            changed = true;
        }
        if (bean.getRegion() == null || bean.getRegion().isBlank()) {
            bean.setRegion(origin.getMacroRegion());
            changed = true;
        }
        if (bean.getGrowingRegion() == null || bean.getGrowingRegion().isBlank()) {
            bean.setGrowingRegion(origin.getGrowingRegion());
            changed = true;
        }
        if (bean.getSpecies() == null || bean.getSpecies().isBlank()) {
            bean.setSpecies("Arabica");
            changed = true;
        }
        if (bean.getVariety() == null || bean.getVariety().isBlank()) {
            bean.setVariety(resolveVerifiedBeanVariety(bean.getSlug()));
            changed = true;
        }
        if (bean.getProcessingMethod() == null || bean.getProcessingMethod().isBlank()) {
            bean.setProcessingMethod(resolveVerifiedBeanProcessing(bean.getSlug()));
            changed = true;
        }
        if (bean.getPackWeightGrams() == null) {
            bean.setPackWeightGrams(bean.getServingSize() != null && bean.getServingSize().contains("500") ? 500 : 250);
            changed = true;
        }
        if (bean.getGrindOptions() == null || bean.getGrindOptions().isBlank()) {
            bean.setGrindOptions("Whole Bean, Espresso Fine, Moka Pot, V60 / Pour Over, French Press");
            changed = true;
        }
        return changed;
    }

    private String resolveVerifiedBeanVariety(String slug) {
        return switch (slug) {
            case "beans-ethiopia-yirgacheffe" -> "Ethiopian Landraces (Heirloom)";
            case "beans-chikmagalur-aa" -> "S795 / Selection 9 (Indian Arabica)";
            case "beans-colombia-huila" -> "Caturra / Typica / Bourbon";
            case "beans-jamaica-blue-mountain" -> "Blue Mountain (Typica)";
            case "beans-kenya-aa-nyeri" -> "SL28 & SL34";
            case "beans-sumatra-mandheling" -> "Typica / Catimor / S795 (Jember)";
            default -> "Arabica";
        };
    }

    private String resolveVerifiedBeanProcessing(String slug) {
        return switch (slug) {
            case "beans-sumatra-mandheling" -> "Giling Basah (Wet-Hulled)";
            case "beans-kenya-aa-nyeri" -> "Double-Fermentation Washed";
            default -> "Washed";
        };
    }

    private CatalogRoot loadCatalog() {
        try (InputStream is = new ClassPathResource("catalog/coffee-origins-varieties.json").getInputStream()) {
            return objectMapper.readValue(is, CatalogRoot.class);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to load coffee-origins-varieties.json", ex);
        }
    }
}

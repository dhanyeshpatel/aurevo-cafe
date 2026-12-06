package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.entity.CoffeeOrigin;
import com.aurevocafe.backend.entity.CoffeeVariety;
import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.repository.CoffeeOriginRepository;
import com.aurevocafe.backend.repository.CoffeeVarietyRepository;
import com.aurevocafe.backend.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/origins")
public class OriginsController {

    public record VarietyDto(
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

    public record LinkedBeanDto(
        Long id,
        String slug,
        String name,
        String servingSize,
        String priceInr,
        Integer stockQty,
        Boolean isAvailable,
        String imageUrl
    ) {}

    public record OriginDto(
        Long id,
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
        List<VarietyDto> varieties,
        List<LinkedBeanDto> matchingBeans
    ) {}

    private final CoffeeOriginRepository originRepository;
    private final CoffeeVarietyRepository varietyRepository;
    private final MenuItemRepository menuItemRepository;

    public OriginsController(
        CoffeeOriginRepository originRepository,
        CoffeeVarietyRepository varietyRepository,
        MenuItemRepository menuItemRepository
    ) {
        this.originRepository = originRepository;
        this.varietyRepository = varietyRepository;
        this.menuItemRepository = menuItemRepository;
    }

    @GetMapping
    public Map<String, Object> list(
        @RequestParam(required = false) String macroRegion,
        @RequestParam(required = false) String country,
        @RequestParam(required = false) String variety,
        @RequestParam(required = false) String search
    ) {
        String reg = normalize(macroRegion);
        String ctry = normalize(country);
        String varSlug = normalize(variety);
        String q = normalize(search);

        List<CoffeeOrigin> allOrigins = originRepository.findAllByOrderByMacroRegionAscCountryAscGrowingRegionAsc();
        List<MenuItem> publishedBeans = menuItemRepository.findByCatalogStatusOrderByIsFeaturedDescIdAsc("PUBLISHED").stream()
            .filter(m -> "COFFEE_BEANS".equals(m.getCategory()))
            .toList();

        List<OriginDto> filtered = allOrigins.stream()
            .filter(o -> reg == null || o.getMacroRegion().equalsIgnoreCase(reg))
            .filter(o -> ctry == null || o.getCountry().equalsIgnoreCase(ctry))
            .filter(o -> varSlug == null || o.getVarieties().stream().anyMatch(v -> v.getSlug().equalsIgnoreCase(varSlug)))
            .filter(o -> q == null
                || o.getCountry().toLowerCase().contains(q)
                || o.getGrowingRegion().toLowerCase().contains(q)
                || o.getMacroRegion().toLowerCase().contains(q)
                || (o.getLocalName() != null && o.getLocalName().toLowerCase().contains(q))
                || (o.getAliases() != null && o.getAliases().toLowerCase().contains(q))
                || o.getSpecies().toLowerCase().contains(q)
                || o.getVarieties().stream().anyMatch(v ->
                    v.getName().toLowerCase().contains(q)
                    || (v.getAliases() != null && v.getAliases().toLowerCase().contains(q))))
            .map(o -> toDto(o, publishedBeans))
            .toList();

        long countriesCount = allOrigins.stream().map(CoffeeOrigin::getCountry).distinct().count();
        long purchasableBeansCount = publishedBeans.stream()
            .filter(b -> b.getPriceInr() != null && Boolean.TRUE.equals(b.getIsAvailable()) && b.getStockQty() > 0)
            .count();

        return Map.of(
            "counts", Map.of(
                "producingCountries", countriesCount,
                "originProfiles", allOrigins.size(),
                "varieties", varietyRepository.count(),
                "purchasableBeanSkus", purchasableBeansCount
            ),
            "origins", filtered,
            "varieties", varietyRepository.findAllByOrderByNameAsc().stream().map(this::toVarietyDto).toList()
        );
    }

    @GetMapping("/{slug}")
    public OriginDto getBySlug(@PathVariable String slug) {
        CoffeeOrigin origin = originRepository.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Origin not found"));
        List<MenuItem> publishedBeans = menuItemRepository.findByCatalogStatusOrderByIsFeaturedDescIdAsc("PUBLISHED").stream()
            .filter(m -> "COFFEE_BEANS".equals(m.getCategory()))
            .toList();
        return toDto(origin, publishedBeans);
    }

    private OriginDto toDto(CoffeeOrigin o, List<MenuItem> publishedBeans) {
        List<LinkedBeanDto> matching = publishedBeans.stream()
            .filter(b -> o.getId().equals(b.getOriginId())
                || (b.getOriginCountry() != null && b.getOriginCountry().toLowerCase().contains(o.getCountry().toLowerCase())))
            .map(b -> new LinkedBeanDto(
                b.getId(),
                b.getSlug(),
                b.getName(),
                b.getServingSize(),
                b.getPriceInr() != null ? b.getPriceInr().toPlainString() : null,
                b.getStockQty(),
                b.getIsAvailable(),
                b.getImageUrl()
            ))
            .toList();

        return new OriginDto(
            o.getId(),
            o.getSlug(),
            o.getCountry(),
            o.getMacroRegion(),
            o.getGrowingRegion(),
            o.getLocalName(),
            o.getAliases(),
            o.getSpecies(),
            o.getProcessingMethods(),
            o.getElevationMasl(),
            o.getOriginStory(),
            o.getImageUrl(),
            o.getImageAlt(),
            o.getImageCaption(),
            o.getImageSource(),
            o.getSourceName(),
            o.getSourceUrl(),
            o.getVerifiedDate().toString(),
            o.getIcoMember(),
            o.getVarieties().stream().map(this::toVarietyDto).toList(),
            matching
        );
    }

    private VarietyDto toVarietyDto(CoffeeVariety v) {
        return new VarietyDto(
            v.getSlug(),
            v.getName(),
            v.getSpecies(),
            v.getLineage(),
            v.getAliases(),
            v.getWcrVerified(),
            v.getNotes(),
            v.getSourceName(),
            v.getSourceUrl(),
            v.getVerifiedDate().toString()
        );
    }

    private String normalize(String val) {
        if (val == null || val.isBlank() || val.equalsIgnoreCase("ALL")) return null;
        return val.trim().toLowerCase();
    }
}

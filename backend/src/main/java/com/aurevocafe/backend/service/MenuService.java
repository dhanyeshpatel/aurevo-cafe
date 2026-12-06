package com.aurevocafe.backend.service;

import com.aurevocafe.backend.dto.ApiDtos.MenuItemRequest;
import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.List;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    public static String foldAccents(String input) {
        if (input == null || input.isBlank()) return "";
        String replaced = input.replace('đ', 'd').replace('Đ', 'D');
        return Normalizer.normalize(replaced, Normalizer.Form.NFD)
            .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
            .toLowerCase()
            .trim();
    }

    public List<MenuItem> list(
        String category,
        String region,
        String origin,
        String servingTemp,
        String preparation,
        String roast,
        String grind,
        String availability,
        boolean vegOnly,
        boolean featuredOnly,
        String search
    ) {
        String cat = blankToNull(category);
        String reg = foldAccents(blankToNull(region));
        String org = foldAccents(blankToNull(origin));
        String temp = foldAccents(blankToNull(servingTemp));
        String prep = foldAccents(blankToNull(preparation));
        String rst = foldAccents(blankToNull(roast));
        String grd = foldAccents(blankToNull(grind));
        String avail = blankToNull(availability);
        String q = foldAccents(blankToNull(search));

        return menuItemRepository.findByCatalogStatusOrderByIsFeaturedDescIdAsc("PUBLISHED").stream()
            .filter(m -> cat == null || m.getCategory().equalsIgnoreCase(cat))
            .filter(m -> reg.isEmpty() || foldAccents(m.getRegion()).contains(reg))
            .filter(m -> org.isEmpty() || foldAccents(m.getOriginCountry()).contains(org) || foldAccents(m.getGrowingRegion()).contains(org))
            .filter(m -> temp.isEmpty() || foldAccents(m.getServingTemp()).contains(temp))
            .filter(m -> prep.isEmpty() || foldAccents(m.getBrewingMethod()).contains(prep) || foldAccents(m.getSubcategory()).contains(prep))
            .filter(m -> rst.isEmpty() || foldAccents(m.getRoastLevel()).equals(rst))
            .filter(m -> grd.isEmpty() || foldAccents(m.getGrindOptions()).contains(grd))
            .filter(m -> avail == null
                || ("IN_STOCK".equalsIgnoreCase(avail) && m.getPriceInr() != null && Boolean.TRUE.equals(m.getIsAvailable()) && m.getStockQty() > 0)
                || ("PENDING".equalsIgnoreCase(avail) && (m.getPriceInr() == null || !Boolean.TRUE.equals(m.getIsAvailable()) || m.getStockQty() <= 0)))
            .filter(m -> !vegOnly || Boolean.TRUE.equals(m.getIsVeg()))
            .filter(m -> !featuredOnly || Boolean.TRUE.equals(m.getIsFeatured()))
            .filter(m -> q.isEmpty()
                || foldAccents(m.getName()).contains(q)
                || foldAccents(m.getLocalName()).contains(q)
                || foldAccents(m.getAliases()).contains(q)
                || foldAccents(m.getIngredients()).contains(q)
                || foldAccents(m.getOriginCountry()).contains(q)
                || foldAccents(m.getGrowingRegion()).contains(q)
                || foldAccents(m.getVariety()).contains(q)
                || foldAccents(m.getRegion()).contains(q)
                || foldAccents(m.getTastingNotes()).contains(q)
                || foldAccents(m.getSubcategory()).contains(q))
            .toList();
    }

    public List<MenuItem> listAllForAdmin() {
        return menuItemRepository.findAllByOrderByIsFeaturedDescIdAsc();
    }

    public MenuItem getBySlug(String slug) {
        MenuItem item = menuItemRepository.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found"));
        if (!"PUBLISHED".equalsIgnoreCase(item.getCatalogStatus())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item is not published");
        }
        return item;
    }

    @Transactional
    public MenuItem create(MenuItemRequest req) {
        if (menuItemRepository.findBySlug(req.slug().trim()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Slug already exists");
        }
        MenuItem item = new MenuItem();
        applyRequest(item, req);
        return menuItemRepository.save(item);
    }

    @Transactional
    public MenuItem update(Long id, MenuItemRequest req) {
        MenuItem item = menuItemRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found"));
        applyRequest(item, req);
        return menuItemRepository.save(item);
    }

    @Transactional
    public MenuItem approvePricingAndStock(Long id, BigDecimal priceInr, Integer stockQty, Boolean isAvailable, String catalogStatus) {
        MenuItem item = menuItemRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found"));
        if (priceInr != null && priceInr.compareTo(BigDecimal.ZERO) > 0) {
            item.setPriceInr(priceInr);
        }
        if (stockQty != null && stockQty >= 0) {
            item.setStockQty(stockQty);
        }
        if (isAvailable != null) {
            if (Boolean.TRUE.equals(isAvailable) && (item.getPriceInr() == null || item.getStockQty() <= 0)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Set an approved price and positive stock before marking available");
            }
            item.setIsAvailable(isAvailable);
        }
        if (catalogStatus != null && (catalogStatus.equals("PUBLISHED") || catalogStatus.equals("DRAFT"))) {
            item.setCatalogStatus(catalogStatus);
        }
        return menuItemRepository.save(item);
    }

    @Transactional
    public void delete(Long id) {
        if (!menuItemRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found");
        }
        menuItemRepository.deleteById(id);
    }

    private String blankToNull(String val) {
        if (val == null || val.isBlank() || val.equalsIgnoreCase("ALL")) return null;
        return val.trim();
    }

    private void applyRequest(MenuItem item, MenuItemRequest req) {
        item.setSlug(req.slug().trim().toLowerCase());
        item.setName(req.name().trim());
        item.setLocalName(req.localName());
        item.setAliases(req.aliases());
        item.setCategory(req.category().trim());
        item.setSubcategory(req.subcategory().trim());
        item.setRegion(req.region());
        item.setOriginCountry(req.originCountry().trim());
        item.setRoastLevel(req.roastLevel().trim());
        item.setServingTemp(req.servingTemp() != null ? req.servingTemp().trim() : "Hot");
        item.setTastingNotes(req.tastingNotes().trim());
        item.setShortDescription(req.shortDescription().trim());
        item.setRecipeDifference(req.recipeDifference());
        item.setIngredients(req.ingredients().trim());
        item.setAllergens(req.allergens().trim());
        item.setBrewingMethod(req.brewingMethod());
        item.setServingSize(req.servingSize().trim());
        item.setPriceInr(req.priceInr());
        item.setCaffeineMg(req.caffeineMg());
        item.setIsVeg(req.isVeg());
        item.setIsFeatured(req.isFeatured());
        item.setStockQty(req.stockQty());
        item.setIsAvailable(req.isAvailable());
        item.setCatalogStatus(req.catalogStatus() != null ? req.catalogStatus() : "PUBLISHED");
        item.setImageUrl(req.imageUrl());
        item.setImageAlt(req.imageAlt());
        item.setImageSource(req.imageSource());
    }
}

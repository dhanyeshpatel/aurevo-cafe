package com.aurevocafe.backend.service;

import com.aurevocafe.backend.dto.ApiDtos.MenuItemRequest;
import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    public List<MenuItem> list(String category, String region, String origin, String servingTemp, boolean vegOnly, boolean featuredOnly, String search) {
        String cat = (category == null || category.isBlank() || category.equalsIgnoreCase("ALL")) ? null : category.trim();
        String reg = (region == null || region.isBlank() || region.equalsIgnoreCase("ALL")) ? null : region.trim().toLowerCase();
        String org = (origin == null || origin.isBlank() || origin.equalsIgnoreCase("ALL")) ? null : origin.trim().toLowerCase();
        String temp = (servingTemp == null || servingTemp.isBlank() || servingTemp.equalsIgnoreCase("ALL")) ? null : servingTemp.trim().toLowerCase();
        String q = (search == null || search.isBlank()) ? null : search.trim().toLowerCase();

        return menuItemRepository.findByCatalogStatusOrderByIsFeaturedDescIdAsc("PUBLISHED").stream()
            .filter(m -> cat == null || m.getCategory().equalsIgnoreCase(cat))
            .filter(m -> reg == null || (m.getRegion() != null && m.getRegion().toLowerCase().contains(reg)))
            .filter(m -> org == null || m.getOriginCountry().toLowerCase().contains(org))
            .filter(m -> temp == null || (m.getServingTemp() != null && m.getServingTemp().toLowerCase().contains(temp)))
            .filter(m -> !vegOnly || Boolean.TRUE.equals(m.getIsVeg()))
            .filter(m -> !featuredOnly || Boolean.TRUE.equals(m.getIsFeatured()))
            .filter(m -> q == null
                || m.getName().toLowerCase().contains(q)
                || (m.getLocalName() != null && m.getLocalName().toLowerCase().contains(q))
                || (m.getAliases() != null && m.getAliases().toLowerCase().contains(q))
                || m.getIngredients().toLowerCase().contains(q)
                || m.getOriginCountry().toLowerCase().contains(q)
                || (m.getRegion() != null && m.getRegion().toLowerCase().contains(q))
                || m.getTastingNotes().toLowerCase().contains(q)
                || m.getSubcategory().toLowerCase().contains(q))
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

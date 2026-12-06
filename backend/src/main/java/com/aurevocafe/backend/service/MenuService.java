package com.aurevocafe.backend.service;

import com.aurevocafe.backend.dto.ApiDtos.MenuItemRequest;
import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    public List<MenuItem> list(String category, String origin, boolean vegOnly, boolean featuredOnly, String search) {
        String cat = (category == null || category.isBlank() || category.equalsIgnoreCase("ALL")) ? null : category.trim();
        String org = (origin == null || origin.isBlank() || origin.equalsIgnoreCase("ALL")) ? null : origin.trim().toLowerCase();
        String q = (search == null || search.isBlank()) ? null : search.trim().toLowerCase();

        return menuItemRepository.findAllByOrderByIsFeaturedDescIdAsc().stream()
            .filter(m -> cat == null || m.getCategory().equalsIgnoreCase(cat))
            .filter(m -> org == null || m.getOriginCountry().toLowerCase().contains(org))
            .filter(m -> !vegOnly || Boolean.TRUE.equals(m.getIsVeg()))
            .filter(m -> !featuredOnly || Boolean.TRUE.equals(m.getIsFeatured()))
            .filter(m -> q == null
                || m.getName().toLowerCase().contains(q)
                || m.getIngredients().toLowerCase().contains(q)
                || m.getOriginCountry().toLowerCase().contains(q)
                || m.getTastingNotes().toLowerCase().contains(q))
            .toList();
    }

    public MenuItem getBySlug(String slug) {
        return menuItemRepository.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found"));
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
    public void delete(Long id) {
        if (!menuItemRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found");
        }
        menuItemRepository.deleteById(id);
    }

    private void applyRequest(MenuItem item, MenuItemRequest req) {
        item.setSlug(req.slug().trim().toLowerCase());
        item.setName(req.name().trim());
        item.setCategory(req.category().trim());
        item.setSubcategory(req.subcategory().trim());
        item.setOriginCountry(req.originCountry().trim());
        item.setRoastLevel(req.roastLevel().trim());
        item.setTastingNotes(req.tastingNotes().trim());
        item.setShortDescription(req.shortDescription().trim());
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
        item.setImageUrl(req.imageUrl().trim());
    }
}

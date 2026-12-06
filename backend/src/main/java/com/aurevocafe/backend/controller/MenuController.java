package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.service.MenuService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public List<MenuItem> list(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String region,
        @RequestParam(required = false) String origin,
        @RequestParam(required = false) String servingTemp,
        @RequestParam(required = false) String preparation,
        @RequestParam(required = false) String roast,
        @RequestParam(required = false) String grind,
        @RequestParam(required = false) String availability,
        @RequestParam(defaultValue = "false") boolean vegOnly,
        @RequestParam(defaultValue = "false") boolean featuredOnly,
        @RequestParam(required = false) String search
    ) {
        return menuService.list(
            category, region, origin, servingTemp,
            preparation, roast, grind, availability,
            vegOnly, featuredOnly, search
        );
    }

    @GetMapping("/{slug}")
    public MenuItem getBySlug(@PathVariable String slug) {
        return menuService.getBySlug(slug);
    }
}

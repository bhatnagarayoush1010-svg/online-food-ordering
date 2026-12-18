package com.foodordering.controller;

import com.foodordering.model.MenuItem;
import com.foodordering.repository.MenuItemRepository;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/menu")
@CrossOrigin(origins = "*")
public class MenuController {

    private final MenuItemRepository menuRepo;

    public MenuController(MenuItemRepository menuRepo) {
        this.menuRepo = menuRepo;
    }

    @GetMapping
    public List<MenuItem> getMenu(@RequestParam(required = false, defaultValue = "0") long delayMs)
            throws InterruptedException {
        if (delayMs > 0) {
            Thread.sleep(Math.min(delayMs, 10000));
        }
        return menuRepo.findAll();
    }
}

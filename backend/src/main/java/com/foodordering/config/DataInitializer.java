package com.foodordering.config;

import com.foodordering.model.MenuItem;
import com.foodordering.repository.MenuItemRepository;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedMenu(MenuItemRepository menuRepo) {
        return args -> {
            if (menuRepo.count() == 0) {
                menuRepo.saveAll(List.of(
                    new MenuItem("Margherita Pizza", "Classic wood-fired pizza with fresh mozzarella and basil", "Pizza", 12.99),
                    new MenuItem("Veggie Burger", "Grilled plant-based patty with cheddar, lettuce, and house sauce", "Burgers", 9.99),
                    new MenuItem("Paneer Tikka Bowl", "Spiced grilled paneer over basmati rice with mint chutney", "Bowls", 11.49),
                    new MenuItem("Pasta Alfredo", "Fettuccine tossed in creamy parmesan garlic sauce", "Pasta", 13.49),
                    new MenuItem("Crispy Fries", "Golden seasoned potato fries with truffle mayo", "Sides", 4.99),
                    new MenuItem("Mango Lassi", "Chilled sweet yogurt smoothie blended with Alphonso mango", "Beverages", 4.49)
                ));
            }
        };
    }
}

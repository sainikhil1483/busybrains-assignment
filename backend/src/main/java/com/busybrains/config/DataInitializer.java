package com.busybrains.config;

import com.busybrains.entity.Product;
import com.busybrains.entity.User;
import com.busybrains.repository.ProductRepository;
import com.busybrains.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Seeds the database with predefined users and sample products on startup.
 * Creates admin/user accounts and a variety of demo products.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();
        seedProducts();
        logger.info("✅ Database seeded successfully.");
    }

    private void seedUsers() {
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@busybrains.com");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRole(User.Role.ROLE_ADMIN);
            admin.setFullName("Admin User");
            userRepository.save(admin);
            logger.info("✅ Admin user created: admin / Admin@123");
        }

        if (!userRepository.existsByUsername("user")) {
            User user = new User();
            user.setUsername("user");
            user.setEmail("user@busybrains.com");
            user.setPassword(passwordEncoder.encode("User@123"));
            user.setRole(User.Role.ROLE_USER);
            user.setFullName("Regular User");
            userRepository.save(user);
            logger.info("✅ Regular user created: user / User@123");
        }
    }

    private void seedProducts() {
        if (productRepository.count() == 0) {
            String[][] products = {
                {"Samsung Galaxy S24 Ultra", "Electronics",
                 "Latest flagship with 200MP camera, S Pen, and AI features",
                 "109999", "50", "4.8", "2847",
                 "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"},
                {"Apple MacBook Pro 14\"", "Electronics",
                 "M3 Pro chip, 18GB RAM, 512GB SSD - Ultimate performance laptop",
                 "199900", "30", "4.9", "1523",
                 "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"},
                {"Sony WH-1000XM5", "Electronics",
                 "Industry-leading noise canceling headphones with 30hr battery",
                 "29990", "100", "4.7", "5621",
                 "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"},
                {"Nike Air Max 270", "Fashion",
                 "Iconic lifestyle shoe with the biggest Air unit ever seen",
                 "12995", "200", "4.5", "8934",
                 "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"},
                {"The Psychology of Money", "Books",
                 "Timeless lessons on wealth, greed, and happiness by Morgan Housel",
                 "399", "500", "4.9", "23451",
                 "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400"},
                {"Instant Pot Duo 7-in-1", "Kitchen",
                 "Electric pressure cooker, slow cooker, rice cooker, and more",
                 "8999", "75", "4.6", "12087",
                 "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400"},
                {"Levi's 511 Slim Fit Jeans", "Fashion",
                 "Classic slim fit with a hint of stretch for all-day comfort",
                 "3499", "300", "4.4", "6732",
                 "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400"},
                {"iPad Air M2", "Electronics",
                 "Supercharged by M2 chip, stunning Liquid Retina display",
                 "59900", "45", "4.8", "3241",
                 "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400"},
                {"Atomic Habits", "Books",
                 "An Easy & Proven Way to Build Good Habits & Break Bad Ones",
                 "499", "1000", "4.9", "45678",
                 "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400"},
                {"Philips Air Fryer XXL", "Kitchen",
                 "Rapid Air technology for guilt-free fried food with less oil",
                 "14999", "60", "4.5", "9823",
                 "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400"},
                {"OnePlus Nord CE 3", "Electronics",
                 "108MP camera, 80W fast charging, AMOLED display",
                 "24999", "120", "4.3", "4521",
                 "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"},
                {"Wooden Study Table", "Furniture",
                 "Premium solid wood desk with drawer storage and cable management",
                 "15999", "25", "4.6", "2134",
                 "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=400"},
            };

            for (String[] p : products) {
                Product product = new Product();
                product.setName(p[0]);
                product.setCategory(p[1]);
                product.setDescription(p[2]);
                product.setPrice(new BigDecimal(p[3]));
                product.setStock(Integer.parseInt(p[4]));
                product.setRating(Double.parseDouble(p[5]));
                product.setReviewCount(Integer.parseInt(p[6]));
                product.setImageUrl(p[7]);
                productRepository.save(product);
            }
            logger.info("✅ {} sample products created.", products.length);
        }
    }
}

package com.shopora.service;

import com.shopora.dto.CategoryRequest;
import com.shopora.dto.CategoryResponse;
import com.shopora.entity.Category;
import com.shopora.entity.Product;
import com.shopora.exception.BadRequestException;
import com.shopora.exception.ResourceNotFoundException;
import com.shopora.repository.CategoryRepository;
import com.shopora.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        return mapToResponse(category);
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with slug: " + slug));
        return mapToResponse(category);
    }

    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        String name = request.getName().trim();
        String slug = generateSlug(name);
        if (categoryRepository.existsBySlug(slug) || categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Category with name '" + name + "' already exists");
        }

        Category category = Category.builder()
                .name(name)
                .slug(slug)
                .description(request.getDescription())
                .icon(request.getIcon())
                .imageUrl(request.getImageUrl())
                .active(request.getActive() == null || request.getActive())
                .build();

        Category saved = categoryRepository.save(category);
        return mapToResponse(saved);
    }

    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        String newName = request.getName().trim();
        String newSlug = generateSlug(newName);

        categoryRepository.findBySlug(newSlug)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BadRequestException("Another category with slug '" + newSlug + "' already exists");
                });
        categoryRepository.findByNameIgnoreCase(newName)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BadRequestException("Another category with name '" + newName + "' already exists");
                });

        category.setName(newName);
        category.setSlug(newSlug);
        category.setDescription(request.getDescription());
        category.setIcon(request.getIcon());
        category.setImageUrl(request.getImageUrl());
        if (request.getActive() != null) {
            category.setActive(request.getActive());
        }

        Category saved = categoryRepository.save(category);
        return mapToResponse(saved);
    }

    @Transactional
    public void deleteCategory(Long id) {
        deleteCategory(id, null);
    }

    @Transactional
    public void deleteCategory(Long id, Long reassignToId) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        List<Product> linkedProducts = productRepository.findByCategoryId(id);
        if (!linkedProducts.isEmpty()) {
            if (reassignToId == null) {
                throw new BadRequestException(
                        "Cannot delete category '" + category.getName() + "' because it has " +
                        linkedProducts.size() + " product(s). Provide reassignToId or move products first."
                );
            }
            if (reassignToId.equals(id)) {
                throw new BadRequestException("Cannot reassign products to the category being deleted");
            }
            Category target = categoryRepository.findById(reassignToId)
                    .orElseThrow(() -> new ResourceNotFoundException("Target reassignment category not found with id: " + reassignToId));
            for (Product product : linkedProducts) {
                product.setCategory(target);
                product.setCategoryName(target.getName());
            }
            productRepository.saveAll(linkedProducts);
        }

        categoryRepository.delete(category);
    }

    private String generateSlug(String name) {
        return name.toLowerCase().trim().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
    }

    public CategoryResponse mapToResponse(Category c) {
        long productCount = productRepository != null ? productRepository.countByCategoryId(c.getId()) : 0L;
        return CategoryResponse.builder()
                .id(c.getId())
                .name(c.getName())
                .slug(c.getSlug())
                .description(c.getDescription())
                .icon(c.getIcon())
                .imageUrl(c.getImageUrl())
                .active(c.isActive())
                .productCount(productCount)
                .build();
    }
}

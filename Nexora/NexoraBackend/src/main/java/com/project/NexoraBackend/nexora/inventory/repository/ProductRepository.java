package com.project.NexoraBackend.nexora.inventory.repository;

import com.project.NexoraBackend.nexora.inventory.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {

	List<Product> findAllByUser_Id(UUID userId);

	Optional<Product> findByIdAndUser_Id(UUID id, UUID userId);

	boolean existsByUser_IdAndSku(UUID userId, String sku);

	boolean existsByUser_IdAndSkuAndIdNot(UUID userId, String sku, UUID id);

}

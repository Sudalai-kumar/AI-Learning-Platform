package com.aiplatform.repository;

import com.aiplatform.entity.Roadmap;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoadmapRepository extends JpaRepository<Roadmap, Long> {
    List<Roadmap> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT r FROM Roadmap r LEFT JOIN FETCH r.dayPlans WHERE r.id = :id")
    Optional<Roadmap> findByIdWithDayPlans(Long id);
}

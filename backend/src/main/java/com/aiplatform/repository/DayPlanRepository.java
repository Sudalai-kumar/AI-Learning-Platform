package com.aiplatform.repository;

import com.aiplatform.entity.DayPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DayPlanRepository extends JpaRepository<DayPlan, Long> {
    List<DayPlan> findByRoadmapIdOrderByDayNumberAsc(Long roadmapId);
}

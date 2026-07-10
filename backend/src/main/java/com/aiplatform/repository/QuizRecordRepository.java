package com.aiplatform.repository;

import com.aiplatform.entity.QuizRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface QuizRecordRepository extends JpaRepository<QuizRecord, Long> {
    Optional<QuizRecord> findByDayPlanId(Long dayPlanId);
}

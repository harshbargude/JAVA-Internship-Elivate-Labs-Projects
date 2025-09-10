package com.harshbargude.jobportal.service.specifications;

import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import com.harshbargude.jobportal.entity.Job;
import com.harshbargude.jobportal.enums.JobType;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class JobSpecification {

    public static Specification<Job> hasKeyword(String keyword) {
        return (root, query, criteriaBuilder) -> {
            String pattern = "%" + keyword.toLowerCase() + "%";

            root.join("employer", jakarta.persistence.criteria.JoinType.LEFT);

            Predicate titleLike = criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern);
            Predicate descriptionLike = criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern);
            Predicate companyNameLike = criteriaBuilder.like(criteriaBuilder.lower(root.get("employer").get("name")),
                    pattern);

            Predicate isActive = criteriaBuilder.isTrue(root.get("active"));

            Predicate searchPredicate = criteriaBuilder.or(titleLike, descriptionLike, companyNameLike);

            return criteriaBuilder.and(isActive, searchPredicate);
        };
    }

    // A general search specification that can be dynamically built
    public static Specification<Job> searchJobs(String query, JobType jobType, String location,
            BigDecimal minSalary, BigDecimal maxSalary,
            Long employerId, Boolean activeStatus) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            // 1. General Query ('q' from controller) - search in title, description,
            // location
            if (query != null && !query.trim().isEmpty()) {
                String likeQuery = "%" + query.toLowerCase() + "%";
                Predicate titlePredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), likeQuery);
                Predicate descriptionPredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("discription")),
                        likeQuery);
                Predicate locationPredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("location")),
                        likeQuery);
                predicates.add(criteriaBuilder.or(titlePredicate, descriptionPredicate, locationPredicate));
            }

            // 2. Filter by JobType
            if (jobType != null) {
                predicates.add(criteriaBuilder.equal(root.get("jobType"), jobType));
            }

            // 3. Filter by Location (specific, not part of 'q' usually)
            if (location != null && !location.trim().isEmpty()) {
                predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("location")),
                        "%" + location.toLowerCase() + "%"));
            }

            // 4. Filter by Salary Range
            if (minSalary != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("salaryMin"), minSalary));
            }
            if (maxSalary != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("salaryMax"), maxSalary));
            }

            // 5. Filter by Employer
            if (employerId != null) {
                predicates.add(criteriaBuilder.equal(root.get("employer").get("id"), employerId));
            }

            // 6. Filter by active status
            if (activeStatus != null) {
                predicates.add(criteriaBuilder.equal(root.get("active"), activeStatus));
            } else {
                // Default to active jobs if not specified
                predicates.add(criteriaBuilder.isTrue(root.get("active")));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
package com.soldesk.backend.common;

import java.util.List;

import org.springframework.data.domain.Page;

/** 목록 + 페이지 정보를 프론트로 보내는 응답 형식 */
public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
    public static <T> PageResponse<T> of(Page<?> page, List<T> content) {
        return new PageResponse<>(content, page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages());
    }
}

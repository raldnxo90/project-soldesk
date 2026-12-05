package com.soldesk.backend.board;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.soldesk.backend.board.BoardDtos.BoardCreateRequest;
import com.soldesk.backend.board.BoardDtos.BoardCreateResponse;
import com.soldesk.backend.board.BoardDtos.BoardDetail;
import com.soldesk.backend.board.BoardDtos.BoardListItem;
import com.soldesk.backend.common.PageResponse;

import jakarta.validation.Valid;

/**
 * GET은 누구나, POST/DELETE는 로그인한 사람만 (SecurityConfig 참고).
 * 로그인이 필요한 메서드는 Authentication이 항상 채워져서 들어온다.
 */
@RestController
@RequestMapping("/api/boards")
public class BoardController {

    private final BoardService boardService;

    public BoardController(BoardService boardService) {
        this.boardService = boardService;
    }

    @GetMapping
    public PageResponse<BoardListItem> list(@RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "10") int size) {
        return boardService.list(page, size);
    }

    @GetMapping("/{id}")
    public BoardDetail detail(@PathVariable Long id) {
        return boardService.detail(id);
    }

    @PostMapping
    public ResponseEntity<BoardCreateResponse> create(@Valid @RequestBody BoardCreateRequest request,
                                                      Authentication authentication) {
        Long id = boardService.create(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(new BoardCreateResponse(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        boardService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}

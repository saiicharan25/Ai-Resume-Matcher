package com.resumematcher.controller;

import com.resumematcher.dto.MatchResponse;
import com.resumematcher.model.MatchHistory;
import com.resumematcher.model.User;
import com.resumematcher.repository.MatchHistoryRepository;
import com.resumematcher.repository.UserRepository;
import com.resumematcher.service.ResumeMatcherService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/matcher")
public class ResumeMatcherController {

    private final ResumeMatcherService resumeMatcherService;
    private final MatchHistoryRepository matchHistoryRepository;
    private final UserRepository userRepository;

    public ResumeMatcherController(ResumeMatcherService resumeMatcherService,
                                   MatchHistoryRepository matchHistoryRepository,
                                   UserRepository userRepository) {
        this.resumeMatcherService = resumeMatcherService;
        this.matchHistoryRepository = matchHistoryRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found in database"));
    }

    @PostMapping("/match")
    public ResponseEntity<?> matchResume(
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "resume_text", required = false) String resumeText,
            @RequestParam("job_description") String jobDescription,
            @RequestParam(value = "job_title", defaultValue = "Custom Job Description") String jobTitle) {

        try {
            User user = getAuthenticatedUser();
            String extractedResumeText = "";
            String resumeName = "Pasted Text";

            if (file != null && !file.isEmpty()) {
                resumeName = file.getOriginalFilename();
                Map<String, Object> extractionResult = resumeMatcherService.extractSkillsFromFile(file);
                extractedResumeText = (String) extractionResult.get("raw_text");
            } else if (resumeText != null && !resumeText.trim().isEmpty()) {
                extractedResumeText = resumeText;
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Please upload a resume file or paste resume text."));
            }

            if (extractedResumeText == null || extractedResumeText.trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("error", "Failed to extract text from the resume."));
            }

            // Call Python service to match
            MatchResponse matchResponse = resumeMatcherService.matchResumeAndJd(extractedResumeText, jobDescription);

            // Join lists to comma-separated strings for DB storage
            String matchedSkillsStr = matchResponse.getMatched_skills() != null ? 
                    String.join(", ", matchResponse.getMatched_skills()) : "";
            String missingSkillsStr = matchResponse.getMissing_skills() != null ? 
                    String.join(", ", matchResponse.getMissing_skills()) : "";

            // Save to match history
            MatchHistory historyEntry = new MatchHistory();
            historyEntry.setUser(user);
            historyEntry.setResumeName(resumeName);
            historyEntry.setJobTitle(jobTitle);
            historyEntry.setScore(matchResponse.getMatch_score());
            historyEntry.setMatchedSkills(matchedSkillsStr);
            historyEntry.setMissingSkills(missingSkillsStr);
            historyEntry.setTimestamp(LocalDateTime.now());

            matchHistoryRepository.save(historyEntry);

            return ResponseEntity.ok(matchResponse);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error processing matching: " + e.getMessage()));
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory() {
        try {
            User user = getAuthenticatedUser();
            List<MatchHistory> history = matchHistoryRepository.findByUserOrderByTimestampDesc(user);
            
            List<Map<String, Object>> response = history.stream().map(h -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", h.getId());
                map.put("resumeName", h.getResumeName());
                map.put("jobTitle", h.getJobTitle());
                map.put("score", h.getScore());
                map.put("matchedSkills", h.getMatchedSkills());
                map.put("missingSkills", h.getMissingSkills());
                map.put("timestamp", h.getTimestamp().toString());
                return map;
            }).collect(Collectors.toList());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error fetching history: " + e.getMessage()));
        }
    }

    @PostMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "resume_text", required = false) String resumeText,
            @RequestParam(value = "top_n", defaultValue = "5") int topN) {

        try {
            // Check auth (throws if unauthenticated)
            getAuthenticatedUser();
            String extractedResumeText = "";

            if (file != null && !file.isEmpty()) {
                Map<String, Object> extractionResult = resumeMatcherService.extractSkillsFromFile(file);
                extractedResumeText = (String) extractionResult.get("raw_text");
            } else if (resumeText != null && !resumeText.trim().isEmpty()) {
                extractedResumeText = resumeText;
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Please upload a resume file or paste resume text."));
            }

            if (extractedResumeText == null || extractedResumeText.trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("error", "Failed to extract text from the resume."));
            }

            List<Map<String, Object>> recommendations = resumeMatcherService.getJobRecommendations(extractedResumeText, topN);
            return ResponseEntity.ok(recommendations);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error getting recommendations: " + e.getMessage()));
        }
    }

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        try {
            // Check auth
            getAuthenticatedUser();
            Map<String, Object> analytics = resumeMatcherService.getMarketAnalytics();
            return ResponseEntity.ok(analytics);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error fetching market analytics: " + e.getMessage()));
        }
    }
}

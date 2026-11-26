package com.resumematcher.service;

import com.resumematcher.dto.MatchRequest;
import com.resumematcher.dto.MatchResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ResumeMatcherService {

    private final RestTemplate restTemplate;
    private final String mlServiceUrl;

    public ResumeMatcherService(RestTemplate restTemplate, @Value("${app.ml-service-url}") String mlServiceUrl) {
        this.restTemplate = restTemplate;
        this.mlServiceUrl = mlServiceUrl;
    }

    public MatchResponse matchResumeAndJd(String resumeText, String jobDescription) {
        String url = mlServiceUrl + "/match";
        MatchRequest request = new MatchRequest(resumeText, jobDescription);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<MatchRequest> entity = new HttpEntity<>(request, headers);
        
        ResponseEntity<MatchResponse> response = restTemplate.postForEntity(url, entity, MatchResponse.class);
        return response.getBody();
    }

    public List<Map<String, Object>> getJobRecommendations(String resumeText, int topN) {
        String url = mlServiceUrl + "/recommendations";
        
        Map<String, Object> request = new HashMap<>();
        request.put("resume_text", resumeText);
        request.put("top_n", topN);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
        
        ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                entity,
                new ParameterizedTypeReference<List<Map<String, Object>>>() {}
        );
        
        return response.getBody();
    }

    public Map<String, Object> getMarketAnalytics() {
        String url = mlServiceUrl + "/analytics";
        
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<Map<String, Object>>() {}
        );
        
        return response.getBody();
    }

    public Map<String, Object> extractSkillsFromFile(MultipartFile file) throws IOException {
        String url = mlServiceUrl + "/extract-skills";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);
        
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        // Wrap the file resource to be sent as multipart
        body.add("file", new MultipartFileResource(file));
        
        HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(body, headers);
        
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                entity,
                new ParameterizedTypeReference<Map<String, Object>>() {}
        );
        
        return response.getBody();
    }

    public Map<String, Object> extractSkillsFromText(String text) {
        String url = mlServiceUrl + "/extract-skills";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);
        
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("text", text);
        
        HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(body, headers);
        
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                entity,
                new ParameterizedTypeReference<Map<String, Object>>() {}
        );
        
        return response.getBody();
    }

    // Helper inner class to wrap MultipartFile for RestTemplate
    private static class MultipartFileResource extends org.springframework.core.io.ByteArrayResource {
        private final String filename;

        public MultipartFileResource(MultipartFile multipartFile) throws IOException {
            super(multipartFile.getBytes());
            this.filename = multipartFile.getOriginalFilename();
        }

        @Override
        public String getFilename() {
            return this.filename;
        }
    }
}

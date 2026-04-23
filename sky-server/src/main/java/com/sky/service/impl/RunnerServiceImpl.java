package com.sky.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.sky.constant.MessageConstant;
import com.sky.dto.RunnerAuditDTO;
import com.sky.dto.RunnerCreateDTO;
import com.sky.dto.RunnerPageQueryDTO;
import com.sky.dto.RunnerStatusDTO;
import com.sky.entity.Runner;
import com.sky.exception.BaseException;
import com.sky.mapper.RunnerMapper;
import com.sky.properties.AliOssProperties;
import com.sky.result.PageResult;
import com.sky.service.NotificationService;
import com.sky.service.RunnerService;
import com.sky.utils.AliOssUtil;
import com.sky.vo.RunnerVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@Slf4j
public class RunnerServiceImpl implements RunnerService {

    @Autowired
    private RunnerMapper runnerMapper;

    @Autowired
    private AliOssUtil aliOssUtil;

    @Autowired
    private AliOssProperties aliOssProperties;

    @Autowired
    private NotificationService notificationService;

    @Override
    public PageResult page(RunnerPageQueryDTO queryDTO) {
        log.info("分页查询跑腿员，查询条件：{}", queryDTO);

        PageHelper.startPage(queryDTO.getPage(), queryDTO.getPageSize());
        Page<RunnerVO> page = runnerMapper.pageQuery(queryDTO);

        return new PageResult(page.getTotal(), page.getResult());
    }

    @Override
    @Transactional
    public void audit(RunnerAuditDTO auditDTO) {
        log.info("审核跑腿员，审核信息：{}", auditDTO);

        Runner runner = runnerMapper.getById(auditDTO.getId());
        if (runner == null) {
            throw new BaseException(MessageConstant.RUNNER_NOT_FOUND);
        }

        if (auditDTO.getAuditStatus() != 1 && auditDTO.getAuditStatus() != 2) {
            throw new BaseException("审核状态不正确");
        }

        runnerMapper.updateAuditStatus(
                auditDTO.getId(),
                auditDTO.getAuditStatus(),
                auditDTO.getRemark()
        );

        log.info("跑腿员审核完成，ID：{}，结果：{}", auditDTO.getId(),
                auditDTO.getAuditStatus() == 1 ? "通过" : "拒绝");

        if (runner.getUserId() != null) {
            boolean approved = auditDTO.getAuditStatus() == 1;
            notificationService.sendAuditResultNotification(
                    runner.getUserId(),
                    auditDTO.getId(),
                    approved,
                    auditDTO.getRemark()
            );
            log.info("已发送审核结果通知给用户: {}", runner.getUserId());
        }
    }

    @Override
    @Transactional
    public void updateStatus(RunnerStatusDTO statusDTO) {
        log.info("更新跑腿员状态，更新信息：{}", statusDTO);

        Runner runner = runnerMapper.getById(statusDTO.getId());
        if (runner == null) {
            throw new BaseException(MessageConstant.RUNNER_NOT_FOUND);
        }

        if (statusDTO.getStatus() != null) {
            if (statusDTO.getStatus() != 0 && statusDTO.getStatus() != 1) {
                throw new BaseException("账号状态不正确");
            }
            runnerMapper.updateStatus(statusDTO.getId(), statusDTO.getStatus());
        }

        if (statusDTO.getIsAvailable() != null) {
            Integer available = statusDTO.getIsAvailable() ? 1 : 0;
            runnerMapper.updateIsAvailable(statusDTO.getId(), available);
        }

        log.info("跑腿员状态更新完成，ID：{}", statusDTO.getId());
    }

    @Override
    public Runner getById(Long id) {
        log.info("根据ID获取跑腿员信息，ID：{}", id);

        Runner runner = runnerMapper.getById(id);
        if (runner == null) {
            throw new BaseException(MessageConstant.RUNNER_NOT_FOUND);
        }

        return runner;
    }

    @Override
    public String generateNextNumber(Integer year) {
        log.info("生成跑腿员编号，年份：{}", year);

        String yearPrefix = String.valueOf(year);
        String maxNumber = runnerMapper.getMaxNumberByYear(yearPrefix);

        int nextSeq = 1;
        if (maxNumber != null && !maxNumber.isEmpty()) {
            String seqStr = maxNumber.substring(4);
            nextSeq = Integer.parseInt(seqStr) + 1;
        }

        String nextNumber = String.format("%s%04d", yearPrefix, nextSeq);
        log.info("生成的下一个编号：{}", nextNumber);

        return nextNumber;
    }

    @Override
    @Transactional
    public Runner create(RunnerCreateDTO createDTO, MultipartFile photo) {
        log.info("Service层：开始创建跑腿员");
        log.info("Service层：参数 - {}", createDTO);

        if (createDTO.getNumber() == null || createDTO.getNumber().trim().isEmpty()) {
            throw new BaseException("编号不能为空");
        }

        if (createDTO.getName() == null || createDTO.getName().trim().isEmpty()) {
            throw new BaseException(MessageConstant.NAME_CANNOT_BE_EMPTY);
        }

        if (createDTO.getIdCard() == null || createDTO.getIdCard().trim().isEmpty()) {
            throw new BaseException(MessageConstant.ID_CARD_INVALID);
        }

        if (!isValidIdCard(createDTO.getIdCard())) {
            throw new BaseException(MessageConstant.ID_CARD_INVALID);
        }

        if (createDTO.getPhone() == null || createDTO.getPhone().trim().isEmpty()) {
            throw new BaseException(MessageConstant.PHONE_INVALID);
        }

        if (!isValidPhone(createDTO.getPhone())) {
            throw new BaseException(MessageConstant.PHONE_INVALID);
        }

        if (photo == null) {
            log.error("Service层：❌ photo 为 null");
            throw new BaseException(MessageConstant.PHOTO_REQUIRED);
        }

        log.info("Service层：✅ 照片验证通过 - 大小: {} bytes", photo.getSize());

        if (photo.getSize() == 0) {
            log.error("Service层：❌ 照片大小为 0");
            throw new BaseException(MessageConstant.PHOTO_REQUIRED);
        }

        Runner existRunner = runnerMapper.getByStudentNo(createDTO.getNumber());
        if (existRunner != null) {
            throw new BaseException(MessageConstant.NUMBER_ALREADY_EXISTS);
        }

        log.info("Service层：开始上传照片到OSS...");
        String photoUrl = uploadPhoto(photo);
        log.info("Service层：照片上传成功，URL: {}", photoUrl);

        Runner runner = Runner.builder()
                .studentNo(createDTO.getNumber())
                .realName(createDTO.getName())
                .idCard(createDTO.getIdCard())
                .phone(createDTO.getPhone())
                .studentCardPhoto(photoUrl)
                .auditStatus(0)
                .balance(BigDecimal.ZERO)
                .totalOrders(0)
                .rating(BigDecimal.valueOf(5.0))
                .status(1)
                .isAvailable(0)
                .createTime(LocalDateTime.now())
                .updateTime(LocalDateTime.now())
                .build();

        runnerMapper.insert(runner);

        log.info("跑腿员创建成功，ID：{}，编号：{}", runner.getId(), runner.getStudentNo());

        return runner;
    }

    private String uploadPhoto(MultipartFile file) {
        try {
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            String objectName = UUID.randomUUID().toString() + extension;

            byte[] bytes = file.getBytes();
            String url = aliOssUtil.upload(bytes, objectName);

            log.info("学生证照片上传成功，URL：{}", url);
            return url;
        } catch (IOException e) {
            log.error("文件上传失败", e);
            throw new BaseException(MessageConstant.UPLOAD_FAILED);
        }
    }

    private boolean isValidIdCard(String idCard) {
        String regex = "(^\\d{15}$)|(^\\d{18}$)|(^\\d{17}(\\d|X|x)$)";
        return idCard.matches(regex);
    }


    private boolean isValidPhone(String phone) {
        String regex = "^1[3-9]\\d{9}$";
        return phone.matches(regex);
    }

    @Override
    public java.util.List<com.sky.entity.Runner> getAvailableRunners() {
        log.info("查询可接单的跑腿员列表");
        return runnerMapper.getAvailableRunners();
    }
}
